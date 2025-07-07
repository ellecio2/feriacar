import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { FinanceApplication } from './entities/finance-application.entity';
import { CoDebtor } from './entities/co-debtor.entity';
import { Reference } from './entities/reference.entity';
import { CreateFinanceApplicationDto } from './dto/create-finance-application.dto';
import { UpdateFinanceApplicationDto } from './dto/update-finance-application.dto';
import { User } from '../users/entities/user.entity';
import { UserRole, ApplicationStatus, VehicleStatus } from '../../common/enums';
import { ClientsService } from '../clients/clients.service';
import { VehiclesService } from '../vehicles/vehicles.service';
import { FinanceCompaniesService } from '../finance-companies/finance-companies.service';

@Injectable()
export class FinanceApplicationsService {
  constructor(
    @InjectRepository(FinanceApplication)
    private readonly financeApplicationRepository: Repository<FinanceApplication>,
    @InjectRepository(CoDebtor)
    private readonly coDebtorRepository: Repository<CoDebtor>,
    @InjectRepository(Reference)
    private readonly referenceRepository: Repository<Reference>,
    private readonly clientsService: ClientsService,
    private readonly vehiclesService: VehiclesService,
    private readonly financeCompaniesService: FinanceCompaniesService,
    private readonly dataSource: DataSource,
  ) {}

  async create(createDto: CreateFinanceApplicationDto, user: User): Promise<FinanceApplication> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Verificar que el cliente existe
      const client = await this.clientsService.findOne(createDto.clientId);

      // Si el usuario es un cliente, verificar que sea su propio registro
      if (user.role === UserRole.CLIENTE) {
        const userClient = await this.clientsService.findByUserId(user.id);
        if (userClient.id !== createDto.clientId) {
          throw new ForbiddenException('No puedes crear aplicaciones para otro cliente');
        }
      }

      // Verificar que el vehículo existe y está disponible
      const vehicle = await this.vehiclesService.findOne(createDto.vehicleId);
      if (vehicle.status !== VehicleStatus.DISPONIBLE) {
        throw new BadRequestException('El vehículo no está disponible');
      }

      // Verificar que la financiera existe
      const financeCompany = await this.financeCompaniesService.findOne(createDto.financeCompanyId);

      // Calcular cuota mensual
      const amount = createDto.requestedAmount - (createDto.downPayment || 0);
      const monthlyPayment = this.financeCompaniesService.calculateMonthlyPayment(
        amount,
        financeCompany.interestRate || 12,
        createDto.financeMonths
      );

      // Crear la aplicación
      const application = this.financeApplicationRepository.create({
        ...createDto,
        monthlyPayment,
        status: ApplicationStatus.PENDIENTE,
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
      await this.vehiclesService.updateStatus(createDto.vehicleId, VehicleStatus.EN_EVALUACION, user);

      await queryRunner.commitTransaction();

      return this.findOne(savedApplication.id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async findAll(user: User, filters?: { status?: ApplicationStatus; financeCompanyId?: string }): Promise<FinanceApplication[]> {
    const query = this.financeApplicationRepository.createQueryBuilder('application')
      .leftJoinAndSelect('application.client', 'client')
      .leftJoinAndSelect('client.user', 'clientUser')
      .leftJoinAndSelect('application.vehicle', 'vehicle')
      .leftJoinAndSelect('vehicle.dealer', 'dealer')
      .leftJoinAndSelect('application.financeCompany', 'financeCompany');

    // Filtrar según el rol del usuario
    if (user.role === UserRole.CLIENTE) {
      const client = await this.clientsService.findByUserId(user.id);
      query.where('application.clientId = :clientId', { clientId: client.id });
    } else if (user.role === UserRole.FINANCIERA) {
      const financeCompany = await this.financeCompaniesService.findByUserId(user.id);
      query.where('application.financeCompanyId = :financeCompanyId', { financeCompanyId: financeCompany.id });
    } else if (user.role === UserRole.DEALER) {
      query.innerJoin('vehicle.dealer', 'vehicleDealer')
        .where('vehicleDealer.userId = :userId', { userId: user.id });
    }

    // Aplicar filtros adicionales
    if (filters?.status) {
      query.andWhere('application.status = :status', { status: filters.status });
    }

    if (filters?.financeCompanyId) {
      query.andWhere('application.financeCompanyId = :financeCompanyId', { financeCompanyId: filters.financeCompanyId });
    }

    return query.getMany();
  }

  async findOne(id: string): Promise<FinanceApplication> {
    const application = await this.financeApplicationRepository.findOne({
      where: { id },
      relations: [
        'client',
        'client.user',
        'vehicle',
        'vehicle.dealer',
        'financeCompany',
        'financeCompany.user',
      ],
    });

    if (!application) {
      throw new NotFoundException('Aplicación no encontrada');
    }

    return application;
  }

  async findWithDetails(id: string): Promise<any> {
    const application = await this.findOne(id);
    
    const coDebtors = await this.coDebtorRepository.find({
      where: { applicationId: id },
    });

    const references = await this.referenceRepository.find({
      where: { applicationId: id },
    });

    return {
      ...application,
      coDebtors,
      references,
    };
  }

  async update(id: string, updateDto: UpdateFinanceApplicationDto, user: User): Promise<FinanceApplication> {
    const application = await this.findOne(id);

    // Verificar permisos
    if (user.role === UserRole.FINANCIERA) {
      const financeCompany = await this.financeCompaniesService.findByUserId(user.id);
      if (application.financeCompanyId !== financeCompany.id) {
        throw new ForbiddenException('No puedes actualizar aplicaciones de otra financiera');
      }
    }

    // Si se aprueba la aplicación, actualizar el estado del vehículo
    if (updateDto.status === ApplicationStatus.APROBADO && application.status !== ApplicationStatus.APROBADO) {
      await this.vehiclesService.updateStatus(application.vehicleId, VehicleStatus.RESERVADO, user);
    }

    // Si se rechaza la aplicación, liberar el vehículo
    if (updateDto.status === ApplicationStatus.RECHAZADO && application.status !== ApplicationStatus.RECHAZADO) {
      await this.vehiclesService.updateStatus(application.vehicleId, VehicleStatus.DISPONIBLE, user);
    }

    Object.assign(application, updateDto);
    return this.financeApplicationRepository.save(application);
  }

  async remove(id: string, user: User): Promise<void> {
    const application = await this.findOne(id);

    // Solo permitir eliminar aplicaciones pendientes
    if (application.status !== ApplicationStatus.PENDIENTE) {
      throw new BadRequestException('Solo se pueden eliminar aplicaciones pendientes');
    }

    // Verificar permisos
    if (user.role === UserRole.CLIENTE) {
      const client = await this.clientsService.findByUserId(user.id);
      if (application.clientId !== client.id) {
        throw new ForbiddenException('No puedes eliminar aplicaciones de otro cliente');
      }
    }

    // Liberar el vehículo
    await this.vehiclesService.updateStatus(application.vehicleId, VehicleStatus.DISPONIBLE, user);

    await this.financeApplicationRepository.remove(application);
  }
}
