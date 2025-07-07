import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { InsuranceCompany } from './entities/insurance-company.entity';
import { CreateInsuranceCompanyDto } from './dto/create-insurance-company.dto';
import { UpdateInsuranceCompanyDto } from './dto/update-insurance-company.dto';
import { RegisterInsuranceCompanyDto } from './dto/register-insurance-company.dto';
import { UsersService } from '../users/users.service';
import { UserRole } from '../../common/enums';

@Injectable()
export class InsuranceCompaniesService {
  constructor(
    @InjectRepository(InsuranceCompany)
    private readonly insuranceCompanyRepository: Repository<InsuranceCompany>,
    private readonly usersService: UsersService,
    private readonly dataSource: DataSource,
  ) {}

  async register(registerDto: RegisterInsuranceCompanyDto): Promise<InsuranceCompany> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Verificar si el RNC ya existe
      const existingCompany = await this.insuranceCompanyRepository.findOne({
        where: { rnc: registerDto.rnc },
      });

      if (existingCompany) {
        throw new ConflictException('Ya existe una aseguradora con este RNC');
      }

      // Crear el usuario
      const { email, password, firstName, lastName, phone, ...companyData } = registerDto;
      
      const user = await this.usersService.create({
        email,
        password,
        firstName,
        lastName,
        phone,
        role: UserRole.ASEGURADORA,
      });

      // Crear la aseguradora
      const insuranceCompany = this.insuranceCompanyRepository.create({
        ...companyData,
        userId: user.id,
      });

      const savedCompany = await queryRunner.manager.save(insuranceCompany);

      await queryRunner.commitTransaction();

      return this.findOne(savedCompany.id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async create(createDto: CreateInsuranceCompanyDto): Promise<InsuranceCompany> {
    // Verificar que el usuario existe y tiene el rol correcto
    const user = await this.usersService.findOne(createDto.userId);
    if (user.role !== UserRole.ASEGURADORA) {
      throw new BadRequestException('El usuario debe tener rol ASEGURADORA');
    }

    // Verificar si el RNC ya existe
    const existingCompany = await this.insuranceCompanyRepository.findOne({
      where: { rnc: createDto.rnc },
    });

    if (existingCompany) {
      throw new ConflictException('Ya existe una aseguradora con este RNC');
    }

    const insuranceCompany = this.insuranceCompanyRepository.create(createDto);
    return this.insuranceCompanyRepository.save(insuranceCompany);
  }

  async findAll(): Promise<InsuranceCompany[]> {
    return this.insuranceCompanyRepository.find({
      relations: ['user'],
    });
  }

  async findOne(id: string): Promise<InsuranceCompany> {
    const company = await this.insuranceCompanyRepository.findOne({
      where: { id },
      relations: ['user'],
    });

    if (!company) {
      throw new NotFoundException('Aseguradora no encontrada');
    }

    return company;
  }

  async findByUserId(userId: string): Promise<InsuranceCompany> {
    const company = await this.insuranceCompanyRepository.findOne({
      where: { userId },
      relations: ['user'],
    });

    if (!company) {
      throw new NotFoundException('Aseguradora no encontrada para este usuario');
    }

    return company;
  }

  async update(id: string, updateDto: UpdateInsuranceCompanyDto): Promise<InsuranceCompany> {
    const company = await this.findOne(id);
    Object.assign(company, updateDto);
    return this.insuranceCompanyRepository.save(company);
  }

  async remove(id: string): Promise<void> {
    const company = await this.findOne(id);
    await this.insuranceCompanyRepository.remove(company);
  }
}
