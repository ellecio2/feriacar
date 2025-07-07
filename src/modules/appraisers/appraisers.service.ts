import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Appraiser } from './entities/appraiser.entity';
import { CreateAppraiserDto } from './dto/create-appraiser.dto';
import { UpdateAppraiserDto } from './dto/update-appraiser.dto';
import { RegisterAppraiserDto } from './dto/register-appraiser.dto';
import { UsersService } from '../users/users.service';
import { FinanceCompaniesService } from '../finance-companies/finance-companies.service';
import { UserRole } from '../../common/enums';

@Injectable()
export class AppraisersService {
  constructor(
    @InjectRepository(Appraiser)
    private readonly appraiserRepository: Repository<Appraiser>,
    private readonly usersService: UsersService,
    private readonly financeCompaniesService: FinanceCompaniesService,
    private readonly dataSource: DataSource,
  ) {}

  async register(registerDto: RegisterAppraiserDto): Promise<Appraiser> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Verificar si el número de licencia ya existe
      if (registerDto.licenseNumber) {
        const existingAppraiser = await this.appraiserRepository.findOne({
          where: { licenseNumber: registerDto.licenseNumber },
        });

        if (existingAppraiser) {
          throw new ConflictException('Ya existe un tasador con este número de licencia');
        }
      }

      // Verificar que la financiera existe si se proporciona
      if (registerDto.financeCompanyId) {
        await this.financeCompaniesService.findOne(registerDto.financeCompanyId);
      }

      // Crear el usuario
      const { email, password, firstName, lastName, phone, ...appraiserData } = registerDto;
      
      const user = await this.usersService.create({
        email,
        password,
        firstName,
        lastName,
        phone,
        role: UserRole.TASADOR,
      });

      // Crear el tasador
      const appraiser = this.appraiserRepository.create({
        ...appraiserData,
        userId: user.id,
      });

      const savedAppraiser = await queryRunner.manager.save(appraiser);

      await queryRunner.commitTransaction();

      return this.findOne(savedAppraiser.id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async create(createDto: CreateAppraiserDto): Promise<Appraiser> {
    // Verificar que el usuario existe y tiene el rol correcto
    const user = await this.usersService.findOne(createDto.userId);
    if (user.role !== UserRole.TASADOR) {
      throw new BadRequestException('El usuario debe tener rol TASADOR');
    }

    // Verificar si el número de licencia ya existe
    if (createDto.licenseNumber) {
      const existingAppraiser = await this.appraiserRepository.findOne({
        where: { licenseNumber: createDto.licenseNumber },
      });

      if (existingAppraiser) {
        throw new ConflictException('Ya existe un tasador con este número de licencia');
      }
    }

    // Verificar que la financiera existe si se proporciona
    if (createDto.financeCompanyId) {
      await this.financeCompaniesService.findOne(createDto.financeCompanyId);
    }

    const appraiser = this.appraiserRepository.create(createDto);
    return this.appraiserRepository.save(appraiser);
  }

  async findAll(filters?: { financeCompanyId?: string }): Promise<Appraiser[]> {
    const query = this.appraiserRepository.createQueryBuilder('appraiser')
      .leftJoinAndSelect('appraiser.user', 'user')
      .leftJoinAndSelect('appraiser.financeCompany', 'financeCompany');

    if (filters?.financeCompanyId) {
      query.where('appraiser.financeCompanyId = :financeCompanyId', { 
        financeCompanyId: filters.financeCompanyId 
      });
    }

    return query.getMany();
  }

  async findOne(id: string): Promise<Appraiser> {
    const appraiser = await this.appraiserRepository.findOne({
      where: { id },
      relations: ['user', 'financeCompany'],
    });

    if (!appraiser) {
      throw new NotFoundException('Tasador no encontrado');
    }

    return appraiser;
  }

  async findByUserId(userId: string): Promise<Appraiser> {
    const appraiser = await this.appraiserRepository.findOne({
      where: { userId },
      relations: ['user', 'financeCompany'],
    });

    if (!appraiser) {
      throw new NotFoundException('Tasador no encontrado para este usuario');
    }

    return appraiser;
  }

  async findByFinanceCompany(financeCompanyId: string): Promise<Appraiser[]> {
    return this.appraiserRepository.find({
      where: { financeCompanyId },
      relations: ['user'],
    });
  }

  async update(id: string, updateDto: UpdateAppraiserDto): Promise<Appraiser> {
    const appraiser = await this.findOne(id);

    // Verificar si el número de licencia ya existe
    if (updateDto.licenseNumber && updateDto.licenseNumber !== appraiser.licenseNumber) {
      const existingAppraiser = await this.appraiserRepository.findOne({
        where: { licenseNumber: updateDto.licenseNumber },
      });

      if (existingAppraiser) {
        throw new ConflictException('Ya existe un tasador con este número de licencia');
      }
    }

    // Verificar que la financiera existe si se proporciona
    if (updateDto.financeCompanyId) {
      await this.financeCompaniesService.findOne(updateDto.financeCompanyId);
    }

    Object.assign(appraiser, updateDto);
    return this.appraiserRepository.save(appraiser);
  }

  async remove(id: string): Promise<void> {
    const appraiser = await this.findOne(id);
    await this.appraiserRepository.remove(appraiser);
  }
}
