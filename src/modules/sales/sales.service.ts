import { Injectable, NotFoundException, ConflictException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, Between } from 'typeorm';
import { Sale } from './entities/sale.entity';
import { CreateSaleDto } from './dto/create-sale.dto';
import { UpdateSaleDto } from './dto/update-sale.dto';
import { SaleStatsDto } from './dto/sale-stats.dto';
import { User } from '../users/entities/user.entity';
import { UserRole, VehicleStatus, SaleType, ApplicationStatus } from '../../common/enums';
import { VehiclesService } from '../vehicles/vehicles.service';
import { ClientsService } from '../clients/clients.service';
import { DealersService } from '../dealers/dealers.service';
import { FinanceApplicationsService } from '../finance-applications/finance-applications.service';
import { CommissionsService } from '../commissions/commissions.service';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class SalesService {
  constructor(
    @InjectRepository(Sale)
    private readonly saleRepository: Repository<Sale>,
    private readonly vehiclesService: VehiclesService,
    private readonly clientsService: ClientsService,
    private readonly dealersService: DealersService,
    private readonly financeApplicationsService: FinanceApplicationsService,
    private readonly commissionsService: CommissionsService,
    private readonly notificationsService: NotificationsService,
    private readonly dataSource: DataSource,
  ) {}

  async create(createDto: CreateSaleDto, user: User): Promise<Sale> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Verificar que el vehículo existe y está disponible para venta
      const vehicle = await this.vehiclesService.findOne(createDto.vehicleId);
      
      if (vehicle.status !== VehicleStatus.DISPONIBLE && 
          vehicle.status !== VehicleStatus.RESERVADO) {
        throw new BadRequestException(
          `El vehículo no está disponible para venta. Estado actual: ${vehicle.status}`
        );
      }

      // Verificar que no exista ya una venta para este vehículo
      const existingSale = await this.saleRepository.findOne({
        where: { vehicleId: createDto.vehicleId },
      });

      if (existingSale) {
        throw new ConflictException('Este vehículo ya ha sido vendido');
      }

      // Verificar que el cliente existe
      await this.clientsService.findOne(createDto.clientId);

      // Verificar que el dealer existe
      const dealer = await this.dealersService.findOne(createDto.dealerId);

      // Verificar permisos del dealer
      if (user.role === UserRole.DEALER) {
        const userDealer = await this.dealersService.findByUserId(user.id);
        if (userDealer.id !== createDto.dealerId) {
          throw new ForbiddenException('No puedes registrar ventas para otro dealer');
        }
        
        // Verificar que el vehículo pertenece al dealer
        if (vehicle.dealerId !== userDealer.id) {
          throw new ForbiddenException('No puedes vender vehículos de otro dealer');
        }
      }

      // Si es venta financiada, verificar la aplicación
      if (createDto.saleType === SaleType.FINANCIAMIENTO) {
        if (!createDto.financeApplicationId) {
          throw new BadRequestException(
            'Se requiere una aplicación de financiamiento para ventas financiadas'
          );
        }

        const application = await this.financeApplicationsService.findOne(
          createDto.financeApplicationId
        );

        // Verificar que la aplicación está aprobada
        if (application.status !== ApplicationStatus.APROBADO) {
          throw new BadRequestException(
            'La aplicación de financiamiento debe estar aprobada'
          );
        }

        // Verificar que la aplicación es para el mismo vehículo y cliente
        if (application.vehicleId !== createDto.vehicleId) {
          throw new BadRequestException(
            'La aplicación de financiamiento no corresponde al vehículo'
          );
        }

        if (application.clientId !== createDto.clientId) {
          throw new BadRequestException(
            'La aplicación de financiamiento no corresponde al cliente'
          );
        }
      }

      // Calcular comisión
      const commissionAmount = await this.commissionsService.calculateCommission(
        createDto.saleType,
        createDto.salePrice
      );

      // Crear la venta
      const sale = this.saleRepository.create({
        ...createDto,
        commissionAmount,
      });

      const savedSale = await queryRunner.manager.save(sale);

      // Actualizar estado del vehículo
      const newStatus = createDto.saleType === SaleType.FINANCIAMIENTO
        ? VehicleStatus.VENDIDO_FINANCIADO
        : VehicleStatus.VENDIDO_CASH;

      await this.vehiclesService.updateStatus(createDto.vehicleId, newStatus, user);

      // Crear notificaciones
      await this.createSaleNotifications(savedSale, vehicle, dealer);

      await queryRunner.commitTransaction();

      return this.findOne(savedSale.id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  private async createSaleNotifications(sale: Sale, vehicle: any, dealer: any): Promise<void> {
    // Notificar al dealer
    await this.notificationsService.create({
      userId: dealer.userId,
      title: '¡Venta Confirmada!',
      message: `Se ha confirmado la venta del vehículo ${vehicle.brand} ${vehicle.model} ${vehicle.year}`,
      type: 'sale_confirmed',
      metadata: { saleId: sale.id, vehicleId: vehicle.id },
    });

    // Notificar al cliente si tiene usuario asociado
    const client = await this.clientsService.findOne(sale.clientId);
    if (client.userId) {
      await this.notificationsService.create({
        userId: client.userId,
        title: '¡Felicitaciones por tu compra!',
        message: `Tu compra del ${vehicle.brand} ${vehicle.model} ${vehicle.year} ha sido confirmada`,
        type: 'purchase_confirmed',
        metadata: { saleId: sale.id, vehicleId: vehicle.id },
      });
    }

    // Notificar al admin sobre la comisión
    const admins = await this.getUsersByRole(UserRole.ADMIN);
    for (const admin of admins) {
      await this.notificationsService.create({
        userId: admin.id,
        title: 'Nueva Venta Registrada',
        message: `Venta confirmada con comisión de $${sale.commissionAmount}`,
        type: 'commission_generated',
        metadata: { saleId: sale.id, commissionAmount: sale.commissionAmount },
      });
    }

    // Si es venta financiada, notificar a la aseguradora y GPS
    if (sale.saleType === SaleType.FINANCIAMIENTO && sale.financeApplicationId) {
      // Aquí se implementarían las notificaciones a aseguradora y GPS
      // cuando tengamos el módulo de órdenes GPS
    }
  }

  private async getUsersByRole(role: UserRole): Promise<User[]> {
    // Este método debería estar en UsersService
    // Por ahora retornamos array vacío
    return [];
  }

  async findAll(user: User, filters?: {
    dealerId?: string;
    clientId?: string;
    saleType?: SaleType;
    startDate?: Date;
    endDate?: Date;
  }): Promise<Sale[]> {
    const query = this.saleRepository.createQueryBuilder('sale')
      .leftJoinAndSelect('sale.vehicle', 'vehicle')
      .leftJoinAndSelect('vehicle.dealer', 'vehicleDealer')
      .leftJoinAndSelect('sale.client', 'client')
      .leftJoinAndSelect('client.user', 'clientUser')
      .leftJoinAndSelect('sale.dealer', 'dealer')
      .leftJoinAndSelect('dealer.user', 'dealerUser')
      .leftJoinAndSelect('sale.financeApplication', 'financeApplication');

    // Filtrar según el rol del usuario
    if (user.role === UserRole.DEALER) {
      const userDealer = await this.dealersService.findByUserId(user.id);
      query.where('sale.dealerId = :dealerId', { dealerId: userDealer.id });
    } else if (user.role === UserRole.CLIENTE) {
      const userClient = await this.clientsService.findByUserId(user.id);
      query.where('sale.clientId = :clientId', { clientId: userClient.id });
    }

    // Aplicar filtros adicionales
    if (filters?.dealerId) {
      query.andWhere('sale.dealerId = :dealerId', { dealerId: filters.dealerId });
    }

    if (filters?.clientId) {
      query.andWhere('sale.clientId = :clientId', { clientId: filters.clientId });
    }

    if (filters?.saleType) {
      query.andWhere('sale.saleType = :saleType', { saleType: filters.saleType });
    }

    if (filters?.startDate && filters?.endDate) {
      query.andWhere('sale.createdAt BETWEEN :startDate AND :endDate', {
        startDate: filters.startDate,
        endDate: filters.endDate,
      });
    }

    return query.orderBy('sale.createdAt', 'DESC').getMany();
  }

  async findOne(id: string): Promise<Sale> {
    const sale = await this.saleRepository.findOne({
      where: { id },
      relations: [
        'vehicle',
        'vehicle.dealer',
        'client',
        'client.user',
        'dealer',
        'dealer.user',
        'financeApplication',
      ],
    });

    if (!sale) {
      throw new NotFoundException('Venta no encontrada');
    }

    return sale;
  }

  async update(id: string, updateDto: UpdateSaleDto, user: User): Promise<Sale> {
    const sale = await this.findOne(id);

    // Solo admin puede actualizar ventas
    if (user.role !== UserRole.ADMIN) {
      throw new ForbiddenException('Solo administradores pueden actualizar ventas');
    }

    // Si se actualiza el precio, recalcular comisión
    if (updateDto.salePrice && updateDto.salePrice !== sale.salePrice) {
      const newCommission = await this.commissionsService.calculateCommission(
        sale.saleType,
        updateDto.salePrice
      );
      sale.commissionAmount = newCommission;
    }

    Object.assign(sale, updateDto);
    return this.saleRepository.save(sale);
  }

  async getStats(filters?: {
    dealerId?: string;
    startDate?: Date;
    endDate?: Date;
  }): Promise<SaleStatsDto> {
    const query = this.saleRepository.createQueryBuilder('sale');

    if (filters?.dealerId) {
      query.where('sale.dealerId = :dealerId', { dealerId: filters.dealerId });
    }

    if (filters?.startDate && filters?.endDate) {
      query.andWhere('sale.createdAt BETWEEN :startDate AND :endDate', {
        startDate: filters.startDate,
        endDate: filters.endDate,
      });
    }

    const sales = await query.getMany();

    const stats: SaleStatsDto = {
      totalSales: sales.length,
      totalRevenue: 0,
      totalCommissions: 0,
      salesByType: {
        financiamiento: 0,
        efectivo: 0,
        transferencia: 0,
      },
      revenueByType: {
        financiamiento: 0,
        efectivo: 0,
        transferencia: 0,
      },
      commissionsByType: {
        financiamiento: 0,
        efectivo: 0,
        transferencia: 0,
      },
    };

    for (const sale of sales) {
      stats.totalRevenue += Number(sale.salePrice);
      stats.totalCommissions += Number(sale.commissionAmount);

      const type = sale.saleType.toLowerCase() as keyof typeof stats.salesByType;
      stats.salesByType[type]++;
      stats.revenueByType[type] += Number(sale.salePrice);
      stats.commissionsByType[type] += Number(sale.commissionAmount);
    }

    return stats;
  }

  async markAsDelivered(id: string, user: User): Promise<Sale> {
    const sale = await this.findOne(id);

    // Verificar permisos
    if (user.role === UserRole.DEALER) {
      const userDealer = await this.dealersService.findByUserId(user.id);
      if (sale.dealerId !== userDealer.id) {
        throw new ForbiddenException('No puedes marcar como entregada una venta de otro dealer');
      }
    }

    // Actualizar estado del vehículo a ENTREGADO
    await this.vehiclesService.updateStatus(sale.vehicleId, VehicleStatus.ENTREGADO, user);

    // Notificar al cliente si tiene usuario asociado
    const client = await this.clientsService.findOne(sale.clientId);
    if (client.userId) {
      await this.notificationsService.create({
        userId: client.userId,
        title: 'Vehículo Entregado',
        message: 'Tu vehículo ha sido entregado exitosamente. ¡Disfruta tu nueva compra!',
        type: 'vehicle_delivered',
        metadata: { saleId: sale.id },
      });
    }

    return sale;
  }
}
