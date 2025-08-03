import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { FinanceCompany } from './entities/finance-company.entity';
import { CreateFinanceCompanyDto } from './dto/create-finance-company.dto';
import { UpdateFinanceCompanyDto } from './dto/update-finance-company.dto';
import { RegisterFinanceCompanyDto } from './dto/register-finance-company.dto';
import { UsersService } from '../users/users.service';
import { UserRole } from '../../common/enums';

@Injectable()
export class FinanceCompaniesService {
  constructor(
    @InjectRepository(FinanceCompany)
    private readonly financeCompanyRepository: Repository<FinanceCompany>,
    private readonly usersService: UsersService,
    private readonly dataSource: DataSource,
  ) {}

  async register(registerDto: RegisterFinanceCompanyDto): Promise<FinanceCompany> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Verificar si el RNC ya existe
      const existingCompany = await this.financeCompanyRepository.findOne({
        where: { rnc: registerDto.rnc },
      });

      if (existingCompany) {
        throw new ConflictException('Ya existe una financiera con este RNC');
      }

      // Crear el usuario
      const { email, password, firstName, lastName, phone, ...companyData } = registerDto;
      
      const user = await this.usersService.create({
        email,
        password,
        firstName,
        lastName,
        phone,
        role: UserRole.FINANCIERA,
      });

      // Crear la financiera - mapear interestRate a baseInterestRate
      const { interestRate, maxFinanceMonths, ...otherCompanyData } = companyData;
      const financeCompany = this.financeCompanyRepository.create({
        ...otherCompanyData,
        userId: user.id,
        baseInterestRate: interestRate,
        maxFinanceMonths: maxFinanceMonths,
      });

      const savedCompany = await queryRunner.manager.save(financeCompany);

      await queryRunner.commitTransaction();

      return this.findOne(savedCompany.id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async create(createDto: CreateFinanceCompanyDto): Promise<FinanceCompany> {
    // Verificar que el usuario existe y tiene el rol correcto
    const user = await this.usersService.findOne(createDto.userId);
    if (user.role !== UserRole.FINANCIERA) {
      throw new BadRequestException('El usuario debe tener rol FINANCIERA');
    }

    // Verificar si el RNC ya existe
    const existingCompany = await this.financeCompanyRepository.findOne({
      where: { rnc: createDto.rnc },
    });

    if (existingCompany) {
      throw new ConflictException('Ya existe una financiera con este RNC');
    }

    // Mapear interestRate a baseInterestRate
    const { interestRate, maxFinanceMonths, ...otherData } = createDto;
    const financeCompany = this.financeCompanyRepository.create({
      ...otherData,
      baseInterestRate: interestRate,
      maxFinanceMonths: maxFinanceMonths,
    });
    return this.financeCompanyRepository.save(financeCompany);
  }

  async findAll(): Promise<FinanceCompany[]> {
    return this.financeCompanyRepository.find({
      relations: ['user'],
    });
  }

  async findOne(id: string): Promise<FinanceCompany> {
    const company = await this.financeCompanyRepository.findOne({
      where: { id },
      relations: ['user'],
    });

    if (!company) {
      throw new NotFoundException('Financiera no encontrada');
    }

    return company;
  }

  async findByUserId(userId: string): Promise<FinanceCompany> {
    const company = await this.financeCompanyRepository.findOne({
      where: { userId },
      relations: ['user'],
    });

    if (!company) {
      throw new NotFoundException('Financiera no encontrada para este usuario');
    }

    return company;
  }

  async update(id: string, updateDto: UpdateFinanceCompanyDto): Promise<FinanceCompany> {
    const company = await this.findOne(id);
    
    // Mapear interestRate a baseInterestRate si está presente
    const { interestRate, ...otherUpdates } = updateDto;
    const updates = {
      ...otherUpdates,
      ...(interestRate !== undefined && { baseInterestRate: interestRate }),
    };
    
    Object.assign(company, updates);
    return this.financeCompanyRepository.save(company);
  }

  async remove(id: string): Promise<void> {
    const company = await this.findOne(id);
    await this.financeCompanyRepository.remove(company);
  }

  calculateMonthlyPayment(principal: number, interestRate: number, months: number): number {
    const monthlyRate = interestRate / 100 / 12;
    const payment = principal * (monthlyRate * Math.pow(1 + monthlyRate, months)) / 
                   (Math.pow(1 + monthlyRate, months) - 1);
    return Math.round(payment * 100) / 100;
  }
}
