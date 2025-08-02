import { Injectable, NotFoundException, ConflictException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GpsOrder } from './entities/gps-order.entity';
import { CreateGpsOrderDto } from './dto/create-gps-order.dto';
import { UpdateGpsOrderDto } from './dto/update-gps-order.dto';
import { ConfirmInstallationDto } from './dto/confirm-installation.dto';
import { User } from '../users/entities/user.entity';
import { UserRole, SaleType } from '../../common/enums';
import { SalesService } from '../sales/sales.service';
import { GpsProvidersService } from '../gps-providers/gps-providers.service';
import { NotificationsService } from '../notifications/notifications.service';
import { ClientsService } from '../clients/clients.service';
import { DealersService } from '../dealers/dealers.service';

@Injectable()
export class GpsOrdersService {
  constructor(
    @InjectRepository(GpsOrder)
    private readonly gpsOrderRepository: Repository<GpsOrder>,
    private readonly salesService: SalesService,
    private readonly gpsProvidersService: GpsProvidersService,
    private readonly notificationsService: NotificationsService,
    private readonly clientsService: ClientsService,
    private readonly dealersService: DealersService,
  ) {}

  async create(createDto: CreateGpsOrderDto, user: User): Promise<GpsOrder> {
    // Verificar que la venta existe
    const sale = await this.salesService.findOne(createDto.saleId);

    // Solo ventas financiadas requieren GPS
    if (sale.saleType !== SaleType.FINANCIAMIENTO) {
      throw new BadRequestException('Solo las ventas financiadas requieren instalación de GPS');
    }

    // Verificar que no exista ya una orden para esta venta
    const existingOrder = await this.gpsOrderRepository.findOne({
      where: { saleId: createDto.saleId },
    });

    if (existingOrder) {
      throw new ConflictException('Ya existe una orden de GPS para esta venta');
    }

    // Verificar que el proveedor GPS existe
    const gpsProvider = await this.gpsProvidersService.findOne(createDto.gpsProviderId);

    // Crear la orden
    const gpsOrder = this.gpsOrderRepository.create(createDto);
    const savedOrder = await this.gpsOrderRepository.save(gpsOrder);

    // Crear notificaciones
    await this.createOrderNotifications(savedOrder, sale, gpsProvider);

    return this.findOne(savedOrder.id);
  }

  private async createOrderNotifications(
    order: GpsOrder, 
    sale: any, 
    gpsProvider: any
  ): Promise<void> {
    // Notificar al proveedor GPS
    await this.notificationsService.create({
      userId: gpsProvider.userId,
      title: 'Nueva Orden de Instalación GPS',
      message: `Se ha generado una orden de instalación para la venta #${sale.id}`,
      type: 'gps_order_created',
      metadata: { orderId: order.id, saleId: sale.id },
    });

    // Notificar al dealer
    const dealer = await this.dealersService.findOne(sale.dealerId);
    await this.notificationsService.create({
      userId: dealer.userId,
      title: 'Orden GPS Generada',
      message: 'Se ha generado la orden de instalación GPS para tu venta',
      type: 'gps_order_created',
      metadata: { orderId: order.id, saleId: sale.id },
    });
  }

  async findAll(user: User, filters?: {
    gpsProviderId?: string;
    isInstalled?: boolean;
    startDate?: Date;
    endDate?: Date;
  }): Promise<GpsOrder[]> {
    const query = this.gpsOrderRepository.createQueryBuilder('gpsOrder')
      .leftJoinAndSelect('gpsOrder.sale', 'sale')
      .leftJoinAndSelect('sale.vehicle', 'vehicle')
      .leftJoinAndSelect('sale.client', 'client')
      .leftJoinAndSelect('client.user', 'clientUser')
      .leftJoinAndSelect('sale.dealer', 'dealer')
      .leftJoinAndSelect('gpsOrder.gpsProvider', 'gpsProvider')
      .leftJoinAndSelect('gpsProvider.user', 'gpsProviderUser');

    // Filtrar según el rol del usuario
    if (user.role === UserRole.GPS) {
      const userProvider = await this.gpsProvidersService.findByUserId(user.id);
      query.where('gpsOrder.gpsProviderId = :providerId', { providerId: userProvider.id });
    } else if (user.role === UserRole.DEALER) {
      query.innerJoin('sale.dealer', 'saleDealer')
        .where('saleDealer.userId = :userId', { userId: user.id });
    }

    // Aplicar filtros adicionales
    if (filters?.gpsProviderId) {
      query.andWhere('gpsOrder.gpsProviderId = :gpsProviderId', { 
        gpsProviderId: filters.gpsProviderId 
      });
    }

    if (filters?.isInstalled !== undefined) {
      query.andWhere('gpsOrder.isInstalled = :isInstalled', { 
        isInstalled: filters.isInstalled 
      });
    }

    if (filters?.startDate && filters?.endDate) {
      query.andWhere('gpsOrder.createdAt BETWEEN :startDate AND :endDate', {
        startDate: filters.startDate,
        endDate: filters.endDate,
      });
    }

    return query.orderBy('gpsOrder.createdAt', 'DESC').getMany();
  }

  async findOne(id: string): Promise<GpsOrder> {
    const order = await this.gpsOrderRepository.findOne({
      where: { id },
      relations: [
        'sale',
        'sale.vehicle',
        'sale.client',
        'sale.client.user',
        'sale.dealer',
        'gpsProvider',
        'gpsProvider.user',
      ],
    });

    if (!order) {
      throw new NotFoundException('Orden de GPS no encontrada');
    }

    return order;
  }

  async findBySale(saleId: string): Promise<GpsOrder | null> {
    return this.gpsOrderRepository.findOne({
      where: { saleId },
      relations: ['gpsProvider'],
    });
  }

  async update(id: string, updateDto: UpdateGpsOrderDto, user: User): Promise<GpsOrder> {
    const order = await this.findOne(id);

    // Verificar permisos
    if (user.role === UserRole.GPS) {
      const userProvider = await this.gpsProvidersService.findByUserId(user.id);
      if (order.gpsProviderId !== userProvider.id) {
        throw new ForbiddenException('No puedes actualizar órdenes de otro proveedor GPS');
      }
    }

    Object.assign(order, updateDto);
    return this.gpsOrderRepository.save(order);
  }

  async confirmInstallation(
    id: string, 
    confirmDto: ConfirmInstallationDto, 
    user: User
  ): Promise<GpsOrder> {
    const order = await this.findOne(id);

    // Verificar permisos
    if (user.role === UserRole.GPS) {
      const userProvider = await this.gpsProvidersService.findByUserId(user.id);
      if (order.gpsProviderId !== userProvider.id) {
        throw new ForbiddenException('No puedes confirmar instalaciones de otro proveedor GPS');
      }
    }

    if (order.isInstalled) {
      throw new ConflictException('Esta orden ya ha sido marcada como instalada');
    }

    // Actualizar la orden
    order.deviceSerial = confirmDto.deviceSerial;
    order.isInstalled = true;
    order.installationDate = new Date();

    const updatedOrder = await this.gpsOrderRepository.save(order);

    // Crear notificaciones
    await this.createInstallationNotifications(updatedOrder);

    return updatedOrder;
  }

  private async createInstallationNotifications(order: GpsOrder): Promise<void> {
    const sale = await this.salesService.findOne(order.saleId);
    
    // Notificar al cliente si tiene usuario asociado
    const client = await this.clientsService.findOne(sale.clientId);
    if (client.userId) {
      await this.notificationsService.create({
        userId: client.userId,
        title: 'GPS Instalado',
        message: 'El dispositivo GPS ha sido instalado en tu vehículo. Ya puedes retirar tu vehículo.',
        type: 'gps_installed',
        metadata: { orderId: order.id, deviceSerial: order.deviceSerial },
      });
    }

    // Notificar al dealer
    const dealer = await this.dealersService.findOne(sale.dealerId);
    await this.notificationsService.create({
      userId: dealer.userId,
      title: 'GPS Instalado - Vehículo Listo para Entrega',
      message: `GPS instalado exitosamente. Serial: ${order.deviceSerial}. El vehículo está listo para entrega.`,
      type: 'gps_installed',
      metadata: { orderId: order.id, saleId: sale.id },
    });

    // Notificar al admin
    // Aquí deberíamos obtener todos los admins
    // Por ahora solo creamos la estructura
  }

  async getPendingOrders(user: User): Promise<GpsOrder[]> {
    const query = this.gpsOrderRepository.createQueryBuilder('gpsOrder')
      .leftJoinAndSelect('gpsOrder.sale', 'sale')
      .leftJoinAndSelect('sale.vehicle', 'vehicle')
      .leftJoinAndSelect('sale.client', 'client')
      .leftJoinAndSelect('gpsOrder.gpsProvider', 'gpsProvider')
      .where('gpsOrder.isInstalled = :isInstalled', { isInstalled: false });

    if (user.role === UserRole.GPS) {
      const userProvider = await this.gpsProvidersService.findByUserId(user.id);
      query.andWhere('gpsOrder.gpsProviderId = :providerId', { providerId: userProvider.id });
    }

    return query.orderBy('gpsOrder.createdAt', 'ASC').getMany();
  }

  async scheduleInstallation(
    id: string, 
    installationDate: Date, 
    user: User
  ): Promise<GpsOrder> {
    const order = await this.findOne(id);

    // Verificar permisos
    if (user.role === UserRole.GPS) {
      const userProvider = await this.gpsProvidersService.findByUserId(user.id);
      if (order.gpsProviderId !== userProvider.id) {
        throw new ForbiddenException('No puedes programar instalaciones de otro proveedor GPS');
      }
    }

    if (order.isInstalled) {
      throw new ConflictException('Esta orden ya ha sido instalada');
    }

    order.installationDate = installationDate;
    const updatedOrder = await this.gpsOrderRepository.save(order);

    // Notificar al cliente sobre la fecha programada si tiene usuario asociado
    const sale = await this.salesService.findOne(order.saleId);
    const client = await this.clientsService.findOne(sale.clientId);
    
    if (client.userId) {
      await this.notificationsService.create({
        userId: client.userId,
        title: 'Instalación de GPS Programada',
        message: `La instalación de GPS está programada para el ${installationDate.toLocaleDateString()}`,
        type: 'gps_scheduled',
        metadata: { orderId: order.id, installationDate },
      });
    }

    return updatedOrder;
  }
}
