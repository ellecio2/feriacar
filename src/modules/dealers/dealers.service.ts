import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Dealer } from './entities/dealer.entity';
import { CreateDealerDto } from './dto/create-dealer.dto';
import { UpdateDealerDto } from './dto/update-dealer.dto';
import { RegisterDealerDto } from './dto/register-dealer.dto';
import { UsersService } from '../users/users.service';
import { UserRole } from '../../common/enums';

@Injectable()
export class DealersService {
  constructor(
    @InjectRepository(Dealer)
    private readonly dealerRepository: Repository<Dealer>,
    private readonly usersService: UsersService,
    private readonly dataSource: DataSource,
  ) {}

  async register(registerDealerDto: RegisterDealerDto): Promise<Dealer> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Verificar si el RNC ya existe
      const existingDealer = await this.dealerRepository.findOne({
        where: { rnc: registerDealerDto.rnc },
      });

      if (existingDealer) {
        throw new ConflictException('Ya existe un dealer con este RNC');
      }

      // Crear el usuario
      const { email, password, firstName, lastName, phone, ...dealerData } = registerDealerDto;
      
      const user = await this.usersService.create({
        email,
        password,
        firstName,
        lastName,
        phone,
        role: UserRole.DEALER,
      });

      // Crear el dealer
      const dealer = this.dealerRepository.create({
        ...dealerData,
        userId: user.id,
      });

      const savedDealer = await queryRunner.manager.save(dealer);

      await queryRunner.commitTransaction();

      // Cargar el dealer con la relación del usuario
      return this.findOne(savedDealer.id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async create(createDealerDto: CreateDealerDto): Promise<Dealer> {
    // Verificar que el usuario existe y tiene el rol correcto
    const user = await this.usersService.findOne(createDealerDto.userId);
    if (user.role !== UserRole.DEALER) {
      throw new BadRequestException('El usuario debe tener rol DEALER');
    }

    // Verificar si el RNC ya existe
    const existingDealer = await this.dealerRepository.findOne({
      where: { rnc: createDealerDto.rnc },
    });

    if (existingDealer) {
      throw new ConflictException('Ya existe un dealer con este RNC');
    }

    const dealer = this.dealerRepository.create(createDealerDto);
    return this.dealerRepository.save(dealer);
  }

  async findAll(): Promise<Dealer[]> {
    return this.dealerRepository.find({
      relations: ['user'],
    });
  }

  async findOne(id: string): Promise<Dealer> {
    const dealer = await this.dealerRepository.findOne({
      where: { id },
      relations: ['user'],
    });

    if (!dealer) {
      throw new NotFoundException('Dealer no encontrado');
    }

    return dealer;
  }

  async findByUserId(userId: string): Promise<Dealer> {
    const dealer = await this.dealerRepository.findOne({
      where: { userId },
      relations: ['user'],
    });

    if (!dealer) {
      throw new NotFoundException('Dealer no encontrado para este usuario');
    }

    return dealer;
  }

  async update(id: string, updateDealerDto: UpdateDealerDto): Promise<Dealer> {
    const dealer = await this.findOne(id);
    Object.assign(dealer, updateDealerDto);
    return this.dealerRepository.save(dealer);
  }

  async remove(id: string): Promise<void> {
    const dealer = await this.findOne(id);
    await this.dealerRepository.remove(dealer);
  }
}
