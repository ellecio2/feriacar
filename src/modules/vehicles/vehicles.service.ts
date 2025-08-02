import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Vehicle } from './entities/vehicle.entity';
import { VehicleImage } from './entities/vehicle-image.entity';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';
import { AddImageDto } from './dto/add-image.dto';
import { VehicleStatus, UserRole } from '../../common/enums';
import { User } from '../users/entities/user.entity';
import { DealersService } from '../dealers/dealers.service';
import * as QRCode from 'qrcode';

@Injectable()
export class VehiclesService {
  constructor(
    @InjectRepository(Vehicle)
    private readonly vehicleRepository: Repository<Vehicle>,
    @InjectRepository(VehicleImage)
    private readonly vehicleImageRepository: Repository<VehicleImage>,
    private readonly dealersService: DealersService,
  ) {}

  async create(createVehicleDto: CreateVehicleDto, user: User): Promise<Vehicle> {
    // Si no se proporciona dealerId, obtenerlo del usuario actual si es dealer
    let dealerId = createVehicleDto.dealerId;
    
    if (user.role === UserRole.DEALER) {
      const userDealer = await this.dealersService.findByUserId(user.id);
      dealerId = userDealer.id;
    } else if (!dealerId) {
      throw new BadRequestException('dealerId es requerido para este tipo de usuario');
    }

    // Verificar que el dealer existe
    const dealer = await this.dealersService.findOne(dealerId);

    // Mapear los campos del frontend a los de la base de datos
    const vehicleData = {
      dealerId: dealerId,
      brand: createVehicleDto.brand,
      model: createVehicleDto.model,
      year: createVehicleDto.year,
      mileage: createVehicleDto.mileage,
      plate: createVehicleDto.plate,
      condition: createVehicleDto.condition,
      color: createVehicleDto.color,
      // Mapear fuelType (frontend) a fuelType (entidad)
      fuelType: createVehicleDto.fuelType || createVehicleDto.fuel_type,
      transmission: createVehicleDto.transmission,
      engine: createVehicleDto.engine,
      doors: createVehicleDto.doors,
      seats: createVehicleDto.seats,
      description: createVehicleDto.description,
      accident: createVehicleDto.accident,
      accidentDescription: createVehicleDto.accidentDescription,
      // Mantener compatibilidad hacia atrás con accidentHistory
      accidentHistory: createVehicleDto.accidentHistory,
      previousOwners: createVehicleDto.previousOwners,
      // Mapear precios con prioridad a los campos camelCase del frontend
      originalPrice: createVehicleDto.originalPrice || createVehicleDto.original_price,
      currentPrice: createVehicleDto.currentPrice || createVehicleDto.current_price,
      minAcceptablePrice: createVehicleDto.minAcceptablePrice || createVehicleDto.min_acceptable_price,
      // Status debe estar en minúsculas según el enum
      status: createVehicleDto.status?.toLowerCase() as VehicleStatus || VehicleStatus.DISPONIBLE,
    };

    const vehicle = this.vehicleRepository.create(vehicleData);
    const savedVehicle = await this.vehicleRepository.save(vehicle);

    // Generar QR Code
    const qrUrl = `${process.env.FRONTEND_URL || 'http://localhost:4200'}/vehicles/${savedVehicle.id}`;
    const qrCode = await QRCode.toDataURL(qrUrl, {
      width: 400,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
    });

    savedVehicle.qrCode = qrCode;
    await this.vehicleRepository.save(savedVehicle);

    return savedVehicle;
  }

  async findAll(user: User): Promise<Vehicle[]> {
    const query = this.vehicleRepository.createQueryBuilder('vehicle')
      .leftJoinAndSelect('vehicle.dealer', 'dealer')
      .leftJoinAndSelect('dealer.user', 'dealerUser');

    // Si es un dealer, solo ver sus propios vehículos
    if (user.role === UserRole.DEALER) {
      const dealer = await this.dealersService.findByUserId(user.id);
      query.where('vehicle.dealerId = :dealerId', { dealerId: dealer.id });
    }

    return query.getMany();
  }

  async findOne(id: string): Promise<Vehicle> {
    const vehicle = await this.vehicleRepository.findOne({
      where: { id },
      relations: ['dealer', 'dealer.user'],
    });

    if (!vehicle) {
      throw new NotFoundException('Vehículo no encontrado');
    }

    return vehicle;
  }

  async findByDealer(dealerId: string): Promise<Vehicle[]> {
    return this.vehicleRepository.find({
      where: { dealerId },
      relations: ['dealer'],
    });
  }

  async update(id: string, updateVehicleDto: UpdateVehicleDto, user: User): Promise<Vehicle> {
    const vehicle = await this.findOne(id);

    // Verificar permisos
    if (user.role === UserRole.DEALER) {
      const dealer = await this.dealersService.findByUserId(user.id);
      if (vehicle.dealerId !== dealer.id) {
        throw new ForbiddenException('No puedes actualizar vehículos de otro dealer');
      }
    }

    Object.assign(vehicle, updateVehicleDto);
    return this.vehicleRepository.save(vehicle);
  }

  async remove(id: string, user: User): Promise<void> {
    const vehicle = await this.findOne(id);

    // Verificar permisos
    if (user.role === UserRole.DEALER) {
      const dealer = await this.dealersService.findByUserId(user.id);
      if (vehicle.dealerId !== dealer.id) {
        throw new ForbiddenException('No puedes eliminar vehículos de otro dealer');
      }
    }

    // No eliminar si está vendido
    if (vehicle.status !== VehicleStatus.DISPONIBLE) {
      throw new BadRequestException('No se puede eliminar un vehículo que no está disponible');
    }

    await this.vehicleRepository.remove(vehicle);
  }

  async addImage(vehicleId: string, addImageDto: AddImageDto, user: User): Promise<VehicleImage> {
    const vehicle = await this.findOne(vehicleId);

    // Verificar permisos
    if (user.role === UserRole.DEALER) {
      const dealer = await this.dealersService.findByUserId(user.id);
      if (vehicle.dealerId !== dealer.id) {
        throw new ForbiddenException('No puedes agregar imágenes a vehículos de otro dealer');
      }
    }

    // Si es imagen principal, quitar el flag de las demás
    if (addImageDto.isPrimary) {
      await this.vehicleImageRepository.update(
        { vehicleId },
        { isPrimary: false }
      );
    }

    const image = this.vehicleImageRepository.create({
      vehicleId,
      ...addImageDto,
    });

    return this.vehicleImageRepository.save(image);
  }

  async getImages(vehicleId: string): Promise<VehicleImage[]> {
    await this.findOne(vehicleId); // Verificar que existe
    return this.vehicleImageRepository.find({
      where: { vehicleId },
      order: { isPrimary: 'DESC', createdAt: 'ASC' },
    });
  }

  async incrementViewCount(id: string): Promise<void> {
    await this.vehicleRepository.increment({ id }, 'viewsCount', 1);
  }

  async incrementScanCount(id: string): Promise<void> {
    await this.vehicleRepository.increment({ id }, 'scansCount', 1);
  }

  async updateStatus(id: string, status: VehicleStatus, user: User | null): Promise<Vehicle> {
    const vehicle = await this.findOne(id);

    // Verificar permisos según el estado (solo si hay usuario)
    if (user && user.role === UserRole.DEALER) {
      const dealer = await this.dealersService.findByUserId(user.id);
      if (vehicle.dealerId !== dealer.id) {
        throw new ForbiddenException('No puedes cambiar el estado de vehículos de otro dealer');
      }
    }

    vehicle.status = status;
    return this.vehicleRepository.save(vehicle);
  }
}
