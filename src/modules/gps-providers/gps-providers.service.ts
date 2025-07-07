import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { GpsProvider } from './entities/gps-provider.entity';
import { CreateGpsProviderDto } from './dto/create-gps-provider.dto';
import { UpdateGpsProviderDto } from './dto/update-gps-provider.dto';
import { RegisterGpsProviderDto } from './dto/register-gps-provider.dto';
import { UsersService } from '../users/users.service';
import { UserRole } from '../../common/enums';

@Injectable()
export class GpsProvidersService {
  constructor(
    @InjectRepository(GpsProvider)
    private readonly gpsProviderRepository: Repository<GpsProvider>,
    private readonly usersService: UsersService,
    private readonly dataSource: DataSource,
  ) {}

  async register(registerDto: RegisterGpsProviderDto): Promise<GpsProvider> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Verificar si el RNC ya existe
      const existingProvider = await this.gpsProviderRepository.findOne({
        where: { rnc: registerDto.rnc },
      });

      if (existingProvider) {
        throw new ConflictException('Ya existe un proveedor GPS con este RNC');
      }

      // Crear el usuario
      const { email, password, firstName, lastName, phone, ...providerData } = registerDto;
      
      const user = await this.usersService.create({
        email,
        password,
        firstName,
        lastName,
        phone,
        role: UserRole.GPS,
      });

      // Crear el proveedor GPS
      const gpsProvider = this.gpsProviderRepository.create({
        ...providerData,
        userId: user.id,
      });

      const savedProvider = await queryRunner.manager.save(gpsProvider);

      await queryRunner.commitTransaction();

      return this.findOne(savedProvider.id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async create(createDto: CreateGpsProviderDto): Promise<GpsProvider> {
    // Verificar que el usuario existe y tiene el rol correcto
    const user = await this.usersService.findOne(createDto.userId);
    if (user.role !== UserRole.GPS) {
      throw new BadRequestException('El usuario debe tener rol GPS');
    }

    // Verificar si el RNC ya existe
    const existingProvider = await this.gpsProviderRepository.findOne({
      where: { rnc: createDto.rnc },
    });

    if (existingProvider) {
      throw new ConflictException('Ya existe un proveedor GPS con este RNC');
    }

    const gpsProvider = this.gpsProviderRepository.create(createDto);
    return this.gpsProviderRepository.save(gpsProvider);
  }

  async findAll(): Promise<GpsProvider[]> {
    return this.gpsProviderRepository.find({
      relations: ['user'],
    });
  }

  async findOne(id: string): Promise<GpsProvider> {
    const provider = await this.gpsProviderRepository.findOne({
      where: { id },
      relations: ['user'],
    });

    if (!provider) {
      throw new NotFoundException('Proveedor GPS no encontrado');
    }

    return provider;
  }

  async findByUserId(userId: string): Promise<GpsProvider> {
    const provider = await this.gpsProviderRepository.findOne({
      where: { userId },
      relations: ['user'],
    });

    if (!provider) {
      throw new NotFoundException('Proveedor GPS no encontrado para este usuario');
    }

    return provider;
  }

  async update(id: string, updateDto: UpdateGpsProviderDto): Promise<GpsProvider> {
    const provider = await this.findOne(id);
    Object.assign(provider, updateDto);
    return this.gpsProviderRepository.save(provider);
  }

  async remove(id: string): Promise<void> {
    const provider = await this.findOne(id);
    await this.gpsProviderRepository.remove(provider);
  }
}
