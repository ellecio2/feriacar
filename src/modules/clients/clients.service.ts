import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Client } from './entities/client.entity';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { RegisterClientDto } from './dto/register-client.dto';
import { UsersService } from '../users/users.service';
import { UserRole } from '../../common/enums';

@Injectable()
export class ClientsService {
  constructor(
    @InjectRepository(Client)
    private readonly clientRepository: Repository<Client>,
    private readonly usersService: UsersService,
    private readonly dataSource: DataSource,
  ) {}

  async register(registerClientDto: RegisterClientDto): Promise<Client> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Verificar si la cédula ya existe
      const existingClient = await this.clientRepository.findOne({
        where: { cedula: registerClientDto.cedula },
      });

      if (existingClient) {
        throw new ConflictException('Ya existe un cliente con esta cédula');
      }

      // Crear el usuario
      const { email, password, firstName, lastName, phone, ...clientData } = registerClientDto;
      
      const user = await this.usersService.create({
        email,
        password,
        firstName,
        lastName,
        phone,
        role: UserRole.CLIENTE,
      });

      // Crear el cliente
      const client = this.clientRepository.create({
        ...clientData,
        userId: user.id,
      });

      const savedClient = await queryRunner.manager.save(client);

      await queryRunner.commitTransaction();

      // Cargar el cliente con la relación del usuario
      return this.findOne(savedClient.id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async create(createClientDto: CreateClientDto): Promise<Client> {
    // Verificar que el usuario existe y tiene el rol correcto
    const user = await this.usersService.findOne(createClientDto.userId);
    if (user.role !== UserRole.CLIENTE) {
      throw new BadRequestException('El usuario debe tener rol CLIENTE');
    }

    // Verificar si la cédula ya existe
    const existingClient = await this.clientRepository.findOne({
      where: { cedula: createClientDto.cedula },
    });

    if (existingClient) {
      throw new ConflictException('Ya existe un cliente con esta cédula');
    }

    const client = this.clientRepository.create(createClientDto);
    return this.clientRepository.save(client);
  }

  async findAll(): Promise<Client[]> {
    return this.clientRepository.find({
      relations: ['user'],
    });
  }

  async findOne(id: string): Promise<Client> {
    const client = await this.clientRepository.findOne({
      where: { id },
      relations: ['user'],
    });

    if (!client) {
      throw new NotFoundException('Cliente no encontrado');
    }

    return client;
  }

  async findByUserId(userId: string): Promise<Client> {
    const client = await this.clientRepository.findOne({
      where: { userId },
      relations: ['user'],
    });

    if (!client) {
      throw new NotFoundException('Cliente no encontrado para este usuario');
    }

    return client;
  }

  async findByCedula(cedula: string): Promise<Client | null> {
    return this.clientRepository.findOne({
      where: { cedula },
      relations: ['user'],
    });
  }

  async update(id: string, updateClientDto: UpdateClientDto): Promise<Client> {
    const client = await this.findOne(id);
    Object.assign(client, updateClientDto);
    return this.clientRepository.save(client);
  }

  async remove(id: string): Promise<void> {
    const client = await this.findOne(id);
    await this.clientRepository.remove(client);
  }
}
