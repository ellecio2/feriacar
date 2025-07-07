import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CommissionConfig } from './entities/commission-config.entity';
import { CreateCommissionConfigDto } from './dto/create-commission-config.dto';
import { UpdateCommissionConfigDto } from './dto/update-commission-config.dto';
import { SaleType } from '../../common/enums';

@Injectable()
export class CommissionsService {
  constructor(
    @InjectRepository(CommissionConfig)
    private readonly commissionConfigRepository: Repository<CommissionConfig>,
  ) {}

  async create(createDto: CreateCommissionConfigDto): Promise<CommissionConfig> {
    // Verificar si ya existe una configuración activa para este tipo de venta
    const existingConfig = await this.commissionConfigRepository.findOne({
      where: { 
        saleType: createDto.saleType,
        isActive: true,
      },
    });

    if (existingConfig && createDto.isActive !== false) {
      throw new ConflictException(
        `Ya existe una configuración activa para ventas tipo ${createDto.saleType}. ` +
        'Desactive la configuración existente antes de crear una nueva.'
      );
    }

    const config = this.commissionConfigRepository.create(createDto);
    return this.commissionConfigRepository.save(config);
  }

  async findAll(activeOnly: boolean = false): Promise<CommissionConfig[]> {
    const where = activeOnly ? { isActive: true } : {};
    return this.commissionConfigRepository.find({
      where,
      order: { saleType: 'ASC', createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<CommissionConfig> {
    const config = await this.commissionConfigRepository.findOne({
      where: { id },
    });

    if (!config) {
      throw new NotFoundException('Configuración de comisión no encontrada');
    }

    return config;
  }

  async findBySaleType(saleType: SaleType): Promise<CommissionConfig | null> {
    return this.commissionConfigRepository.findOne({
      where: { 
        saleType,
        isActive: true,
      },
    });
  }

  async update(id: string, updateDto: UpdateCommissionConfigDto): Promise<CommissionConfig> {
    const config = await this.findOne(id);

    // Si se está activando, verificar que no haya otra activa del mismo tipo
    if (updateDto.isActive === true && !config.isActive) {
      const existingActive = await this.findBySaleType(config.saleType);
      if (existingActive && existingActive.id !== id) {
        throw new ConflictException(
          `Ya existe una configuración activa para ventas tipo ${config.saleType}. ` +
          'Desactive la configuración existente antes de activar esta.'
        );
      }
    }

    Object.assign(config, updateDto);
    return this.commissionConfigRepository.save(config);
  }

  async remove(id: string): Promise<void> {
    const config = await this.findOne(id);
    
    if (config.isActive) {
      throw new ConflictException(
        'No se puede eliminar una configuración activa. Desactívela primero.'
      );
    }

    await this.commissionConfigRepository.remove(config);
  }

  async calculateCommission(saleType: SaleType, salePrice: number): Promise<number> {
    const config = await this.findBySaleType(saleType);
    
    if (!config) {
      throw new NotFoundException(
        `No hay configuración de comisión activa para ventas tipo ${saleType}`
      );
    }

    const commission = (salePrice * config.commissionPercentage) / 100;
    return Math.round(commission * 100) / 100; // Redondear a 2 decimales
  }

  async initializeDefaults(): Promise<void> {
    const defaultConfigs = [
      { saleType: SaleType.FINANCIAMIENTO, commissionPercentage: 5.0 },
      { saleType: SaleType.EFECTIVO, commissionPercentage: 3.0 },
      { saleType: SaleType.TRANSFERENCIA, commissionPercentage: 3.0 },
    ];

    for (const config of defaultConfigs) {
      const existing = await this.findBySaleType(config.saleType);
      if (!existing) {
        await this.create({
          ...config,
          isActive: true,
        });
      }
    }
  }
}
