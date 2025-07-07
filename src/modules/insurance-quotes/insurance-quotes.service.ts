import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InsuranceQuote } from './entities/insurance-quote.entity';
import { CreateInsuranceQuoteDto } from './dto/create-insurance-quote.dto';
import { UpdateInsuranceQuoteDto } from './dto/update-insurance-quote.dto';
import { User } from '../users/entities/user.entity';
import { UserRole } from '../../common/enums';
import { VehiclesService } from '../vehicles/vehicles.service';
import { InsuranceCompaniesService } from '../insurance-companies/insurance-companies.service';

@Injectable()
export class InsuranceQuotesService {
  constructor(
    @InjectRepository(InsuranceQuote)
    private readonly insuranceQuoteRepository: Repository<InsuranceQuote>,
    private readonly vehiclesService: VehiclesService,
    private readonly insuranceCompaniesService: InsuranceCompaniesService,
  ) {}

  async create(createDto: CreateInsuranceQuoteDto, user: User): Promise<InsuranceQuote> {
    // Verificar que el vehículo existe
    await this.vehiclesService.findOne(createDto.vehicleId);

    // Verificar que la compañía de seguros existe
    const insuranceCompany = await this.insuranceCompaniesService.findOne(createDto.insuranceCompanyId);

    // Si el usuario es de una aseguradora, verificar que sea su propia compañía
    if (user.role === UserRole.ASEGURADORA) {
      const userCompany = await this.insuranceCompaniesService.findByUserId(user.id);
      if (userCompany.id !== createDto.insuranceCompanyId) {
        throw new ForbiddenException('No puedes crear cotizaciones para otra aseguradora');
      }
    }

    // Desactivar cotizaciones anteriores del mismo tipo si es necesario
    if (createDto.isActive !== false) {
      await this.insuranceQuoteRepository.update(
        { 
          vehicleId: createDto.vehicleId,
          insuranceCompanyId: createDto.insuranceCompanyId,
          coverageType: createDto.coverageType,
        },
        { isActive: false }
      );
    }

    const quote = this.insuranceQuoteRepository.create(createDto);
    return this.insuranceQuoteRepository.save(quote);
  }

  async findAll(filters?: { vehicleId?: string; insuranceCompanyId?: string; isActive?: boolean }): Promise<InsuranceQuote[]> {
    const query = this.insuranceQuoteRepository.createQueryBuilder('quote')
      .leftJoinAndSelect('quote.vehicle', 'vehicle')
      .leftJoinAndSelect('quote.insuranceCompany', 'insuranceCompany')
      .leftJoinAndSelect('insuranceCompany.user', 'insuranceUser');

    if (filters?.vehicleId) {
      query.andWhere('quote.vehicleId = :vehicleId', { vehicleId: filters.vehicleId });
    }

    if (filters?.insuranceCompanyId) {
      query.andWhere('quote.insuranceCompanyId = :insuranceCompanyId', { insuranceCompanyId: filters.insuranceCompanyId });
    }

    if (filters?.isActive !== undefined) {
      query.andWhere('quote.isActive = :isActive', { isActive: filters.isActive });
    }

    return query.getMany();
  }

  async findOne(id: string): Promise<InsuranceQuote> {
    const quote = await this.insuranceQuoteRepository.findOne({
      where: { id },
      relations: ['vehicle', 'insuranceCompany', 'insuranceCompany.user'],
    });

    if (!quote) {
      throw new NotFoundException('Cotización no encontrada');
    }

    return quote;
  }

  async findByVehicle(vehicleId: string, activeOnly: boolean = false): Promise<InsuranceQuote[]> {
    const where: any = { vehicleId };
    if (activeOnly) {
      where.isActive = true;
    }

    return this.insuranceQuoteRepository.find({
      where,
      relations: ['insuranceCompany'],
      order: { annualPremium: 'ASC' },
    });
  }

  async update(id: string, updateDto: UpdateInsuranceQuoteDto, user: User): Promise<InsuranceQuote> {
    const quote = await this.findOne(id);

    // Verificar permisos
    if (user.role === UserRole.ASEGURADORA) {
      const userCompany = await this.insuranceCompaniesService.findByUserId(user.id);
      if (quote.insuranceCompanyId !== userCompany.id) {
        throw new ForbiddenException('No puedes actualizar cotizaciones de otra aseguradora');
      }
    }

    Object.assign(quote, updateDto);
    return this.insuranceQuoteRepository.save(quote);
  }

  async remove(id: string, user: User): Promise<void> {
    const quote = await this.findOne(id);

    // Verificar permisos
    if (user.role === UserRole.ASEGURADORA) {
      const userCompany = await this.insuranceCompaniesService.findByUserId(user.id);
      if (quote.insuranceCompanyId !== userCompany.id) {
        throw new ForbiddenException('No puedes eliminar cotizaciones de otra aseguradora');
      }
    }

    await this.insuranceQuoteRepository.remove(quote);
  }

  async toggleActive(id: string, user: User): Promise<InsuranceQuote> {
    const quote = await this.findOne(id);

    // Verificar permisos
    if (user.role === UserRole.ASEGURADORA) {
      const userCompany = await this.insuranceCompaniesService.findByUserId(user.id);
      if (quote.insuranceCompanyId !== userCompany.id) {
        throw new ForbiddenException('No puedes modificar cotizaciones de otra aseguradora');
      }
    }

    quote.isActive = !quote.isActive;
    return this.insuranceQuoteRepository.save(quote);
  }
}
