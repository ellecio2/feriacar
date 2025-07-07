import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Client } from '../clients/entities/client.entity';
import { FinanceApplication } from '../finance-applications/entities/finance-application.entity';
import { CoDebtor } from '../finance-applications/entities/co-debtor.entity';
import { Reference } from '../finance-applications/entities/reference.entity';
import { VehiclesService } from '../vehicles/vehicles.service';
import { FinanceCompaniesService } from '../finance-companies/finance-companies.service';
import { CreatePublicApplicationDto } from './dto/create-public-application.dto';
import { ApplicationStatus, VehicleStatus } from '../../common/enums';
import { WhatsappService } from '../whatsapp/whatsapp.service';
import { NotificationsService } from '../notifications/notifications.service';
import * as crypto from 'crypto';

@Injectable()
export class PublicApplicationsService {
  constructor(
    @InjectRepository(Client)
    private readonly clientRepository: Repository<Client>,
    @InjectRepository(FinanceApplication)
    private readonly applicationRepository: Repository<FinanceApplication>,
    @InjectRepository(CoDebtor)
    private readonly coDebtorRepository: Repository<CoDebtor>,
    @InjectRepository(Reference)
    private readonly referenceRepository: Repository<Reference>,
    private readonly vehiclesService: VehiclesService,
    private readonly financeCompaniesService: FinanceCompaniesService,
    private readonly whatsappService: WhatsappService,
    private readonly notificationsService: NotificationsService,
    private readonly dataSource: DataSource,
  ) {}

  async createPublicApplication(createDto: CreatePublicApplicationDto): Promise<{
    application: FinanceApplication;
    trackingCode: string;
    documentUploadToken: string;
  }> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Verificar que el vehículo existe y está disponible
      const vehicle = await this.vehiclesService.findOne(createDto.vehicleId);
      if (vehicle.status !== VehicleStatus.DISPONIBLE) {
        throw new BadRequestException('El vehículo no está disponible');
      }

      // Verificar que la financiera existe
      const financeCompany = await this.financeCompaniesService.findOne(createDto.financeCompanyId);

      // Buscar o crear cliente sin usuario
      let client = await this.clientRepository.findOne({
        where: { cedula: createDto.cedula },
      });

      if (!client) {
        // Crear cliente sin usuario (userId será undefined)
        const newClient = new Client();
        newClient.cedula = createDto.cedula;
        
        // Ahora estos campos son opcionales, así que podemos asignar undefined sin problemas
        newClient.birthDate = createDto.birthDate ? new Date(createDto.birthDate) : undefined;
        newClient.address = createDto.address;
        newClient.workplace = createDto.workplace;
        newClient.monthlyIncome = createDto.monthlyIncome;
        newClient.userId = undefined; // Cliente sin usuario
        
        // Asignar campos adicionales si existen en el DTO
        newClient.firstName = createDto.firstName;
        newClient.lastName = createDto.lastName;
        newClient.email = createDto.email;
        newClient.phone = createDto.phone;

        client = await queryRunner.manager.save(Client, newClient);
      } else {
        // Actualizar información del cliente existente si es necesario
        if (createDto.firstName) client.firstName = createDto.firstName;
        if (createDto.lastName) client.lastName = createDto.lastName;
        if (createDto.email) client.email = createDto.email;
        if (createDto.phone) client.phone = createDto.phone;
        if (createDto.address) client.address = createDto.address;
        if (createDto.workplace) client.workplace = createDto.workplace;
        if (createDto.monthlyIncome) client.monthlyIncome = createDto.monthlyIncome;
        if (createDto.birthDate) client.birthDate = new Date(createDto.birthDate);
        
        client = await queryRunner.manager.save(Client, client);
      }

      // Calcular cuota mensual
      const amount = createDto.requestedAmount - (createDto.downPayment || 0);
      const monthlyPayment = this.financeCompaniesService.calculateMonthlyPayment(
        amount,
        financeCompany.interestRate || 12,
        createDto.financeMonths
      );

      // Crear la aplicación
      const application = this.applicationRepository.create({
        clientId: client.id,
        vehicleId: createDto.vehicleId,
        financeCompanyId: createDto.financeCompanyId,
        requestedAmount: createDto.requestedAmount,
        downPayment: createDto.downPayment || 0,
        financeMonths: createDto.financeMonths,
        monthlyPayment,
        status: ApplicationStatus.DOCUMENTOS_PENDIENTES,
      });

      const savedApplication = await queryRunner.manager.save(application);

      // Crear codeudores si existen
      if (createDto.coDebtors && createDto.coDebtors.length > 0) {
        const coDebtors = createDto.coDebtors.map(coDebtor =>
          this.coDebtorRepository.create({
            ...coDebtor,
            applicationId: savedApplication.id,
          })
        );
        await queryRunner.manager.save(coDebtors);
      }

      // Crear referencias si existen
      if (createDto.references && createDto.references.length > 0) {
        const references = createDto.references.map(reference =>
          this.referenceRepository.create({
            ...reference,
            applicationId: savedApplication.id,
          })
        );
        await queryRunner.manager.save(references);
      }

      // Actualizar estado del vehículo
      await this.vehiclesService.updateStatus(createDto.vehicleId, VehicleStatus.EN_EVALUACION, null);

      // Generar código de seguimiento y token para documentos
      const trackingCode = this.generateTrackingCode();
      const documentUploadToken = this.generateDocumentToken();

      // Guardar tokens en metadata de la aplicación
      savedApplication.metadata = {
        trackingCode,
        documentUploadToken,
        documentUploadExpiry: new Date(Date.now() + 48 * 60 * 60 * 1000), // 48 horas
        clientPhone: createDto.phone,
        clientEmail: createDto.email,
        clientName: `${createDto.firstName} ${createDto.lastName}`,
      };
      await queryRunner.manager.save(savedApplication);

      await queryRunner.commitTransaction();

      // Enviar notificaciones
      await this.sendApplicationNotifications(savedApplication, vehicle, financeCompany, createDto);

      return {
        application: savedApplication,
        trackingCode,
        documentUploadToken,
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  private generateTrackingCode(): string {
    // Generar código de 8 caracteres alfanuméricos
    return crypto.randomBytes(4).toString('hex').toUpperCase();
  }

  private generateDocumentToken(): string {
    // Generar token seguro para upload de documentos
    return crypto.randomBytes(32).toString('hex');
  }

  private async sendApplicationNotifications(
    application: any,
    vehicle: any,
    financeCompany: any,
    clientData: CreatePublicApplicationDto,
  ): Promise<void> {
    const vehicleDescription = `${vehicle.brand} ${vehicle.model} ${vehicle.year}`;
    const uploadUrl = `${process.env.FRONTEND_URL}/public/documents/${application.metadata.documentUploadToken}`;

    // Enviar WhatsApp al cliente
    if (clientData.phone) {
      await this.whatsappService.sendTemplateMessage(
        'documents_needed',
        {
          clientName: `${clientData.firstName} ${clientData.lastName}`,
          documents: '• Cédula (ambos lados)\n• Últimos 3 estados de cuenta\n• Carta de trabajo',
          uploadUrl,
          validHours: '48',
        },
        clientData.phone,
      );
    }

    // Notificar a la financiera
    await this.notificationsService.create({
      userId: financeCompany.userId,
      title: 'Nueva Solicitud de Financiamiento',
      message: `Nueva aplicación para ${vehicleDescription} - Cliente: ${clientData.firstName} ${clientData.lastName}`,
      type: 'new_application',
      metadata: {
        applicationId: application.id,
        trackingCode: application.metadata.trackingCode,
      },
    });
  }

  async getApplicationByTracking(trackingCode: string): Promise<any> {
    // Usar query builder para buscar en JSONB
    const application = await this.applicationRepository
      .createQueryBuilder('application')
      .leftJoinAndSelect('application.client', 'client')
      .leftJoinAndSelect('application.vehicle', 'vehicle')
      .leftJoinAndSelect('vehicle.dealer', 'dealer')
      .leftJoinAndSelect('application.financeCompany', 'financeCompany')
      .where("application.metadata->>'trackingCode' = :trackingCode", { trackingCode })
      .getOne();

    if (!application) {
      throw new BadRequestException('Código de seguimiento inválido');
    }

    // Ocultar información sensible
    const safeApplication = {
      id: application.id,
      status: application.status,
      vehicle: {
        brand: application.vehicle.brand,
        model: application.vehicle.model,
        year: application.vehicle.year,
        price: application.vehicle.price,
      },
      financeCompany: {
        name: application.financeCompany.companyName,
      },
      requestedAmount: application.requestedAmount,
      downPayment: application.downPayment,
      financeMonths: application.financeMonths,
      monthlyPayment: application.monthlyPayment,
      createdAt: application.createdAt,
      documentsRequired: this.getRequiredDocuments(application.status),
    };

    return safeApplication;
  }

  async uploadPublicDocument(
    token: string,
    documentType: string,
    fileUrl: string,
  ): Promise<void> {
    // Usar query builder para buscar en JSONB
    const application = await this.applicationRepository
      .createQueryBuilder('application')
      .where("application.metadata->>'documentUploadToken' = :token", { token })
      .getOne();

    if (!application) {
      throw new BadRequestException('Token inválido');
    }

    // Verificar que el token no haya expirado
    const expiry = new Date(application.metadata.documentUploadExpiry);
    if (expiry < new Date()) {
      throw new BadRequestException('El enlace ha expirado');
    }

    // Aquí se guardaría el documento
    // Por simplicidad, actualizamos el metadata
    if (!application.metadata.uploadedDocuments) {
      application.metadata.uploadedDocuments = {};
    }

    application.metadata.uploadedDocuments[documentType] = {
      url: fileUrl,
      uploadedAt: new Date(),
    };

    // Si todos los documentos están cargados, cambiar estado
    const requiredDocs = ['cedula', 'estado_cuenta', 'carta_trabajo'];
    const uploadedDocs = Object.keys(application.metadata.uploadedDocuments);

    if (requiredDocs.every(doc => uploadedDocs.includes(doc))) {
      application.status = ApplicationStatus.EN_REVISION;

      // Notificar a la financiera
      const financeCompany = await this.financeCompaniesService.findOne(application.financeCompanyId);
      await this.notificationsService.create({
        userId: financeCompany.userId,
        title: 'Documentos Completos',
        message: `El cliente ha cargado todos los documentos para la aplicación ${application.metadata.trackingCode}`,
        type: 'documents_complete',
        metadata: { applicationId: application.id },
      });
    }

    await this.applicationRepository.save(application);
  }

  private getRequiredDocuments(status: ApplicationStatus): string[] {
    if (status === ApplicationStatus.DOCUMENTOS_PENDIENTES) {
      return ['Cédula (ambos lados)', 'Últimos 3 estados de cuenta', 'Carta de trabajo'];
    }
    return [];
  }
}
