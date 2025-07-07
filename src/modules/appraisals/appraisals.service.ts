import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Appraisal } from './entities/appraisal.entity';
import { CreateAppraisalDto } from './dto/create-appraisal.dto';
import { UpdateAppraisalDto } from './dto/update-appraisal.dto';
import { User } from '../users/entities/user.entity';
import { UserRole } from '../../common/enums';
import { VehiclesService } from '../vehicles/vehicles.service';
import { AppraisersService } from '../appraisers/appraisers.service';
import { FinanceApplicationsService } from '../finance-applications/finance-applications.service';

@Injectable()
export class AppraisalsService {
  constructor(
    @InjectRepository(Appraisal)
    private readonly appraisalRepository: Repository<Appraisal>,
    private readonly vehiclesService: VehiclesService,
    private readonly appraisersService: AppraisersService,
    private readonly financeApplicationsService: FinanceApplicationsService,
  ) {}

  async create(createDto: CreateAppraisalDto, user: User): Promise<Appraisal> {
    // Verificar que el vehículo existe
    const vehicle = await this.vehiclesService.findOne(createDto.vehicleId);

    // Verificar que el tasador existe
    const appraiser = await this.appraisersService.findOne(createDto.appraiserId);

    // Si el usuario es un tasador, verificar que sea el mismo
    if (user.role === UserRole.TASADOR) {
      const userAppraiser = await this.appraisersService.findByUserId(user.id);
      if (userAppraiser.id !== createDto.appraiserId) {
        throw new ForbiddenException('No puedes crear tasaciones para otro tasador');
      }
    }

    // Si se proporciona una aplicación de financiamiento, verificarla
    if (createDto.financeApplicationId) {
      const application = await this.financeApplicationsService.findOne(createDto.financeApplicationId);
      
      // Verificar que la aplicación es para el mismo vehículo
      if (application.vehicleId !== createDto.vehicleId) {
        throw new BadRequestException('La aplicación de financiamiento no corresponde al vehículo');
      }

      // Si el tasador está asociado a una financiera, verificar que sea la misma
      if (appraiser.financeCompanyId && appraiser.financeCompanyId !== application.financeCompanyId) {
        throw new BadRequestException('El tasador no está autorizado para esta financiera');
      }
    }

    const appraisal = this.appraisalRepository.create(createDto);
    return this.appraisalRepository.save(appraisal);
  }

  async findAll(user: User, filters?: { 
    vehicleId?: string; 
    appraiserId?: string; 
    financeApplicationId?: string;
  }): Promise<Appraisal[]> {
    const query = this.appraisalRepository.createQueryBuilder('appraisal')
      .leftJoinAndSelect('appraisal.vehicle', 'vehicle')
      .leftJoinAndSelect('vehicle.dealer', 'dealer')
      .leftJoinAndSelect('appraisal.appraiser', 'appraiser')
      .leftJoinAndSelect('appraiser.user', 'appraiserUser')
      .leftJoinAndSelect('appraiser.financeCompany', 'financeCompany')
      .leftJoinAndSelect('appraisal.financeApplication', 'financeApplication');

    // Filtrar según el rol del usuario
    if (user.role === UserRole.TASADOR) {
      const appraiser = await this.appraisersService.findByUserId(user.id);
      query.where('appraisal.appraiserId = :appraiserId', { appraiserId: appraiser.id });
    } else if (user.role === UserRole.DEALER) {
      query.innerJoin('vehicle.dealer', 'vehicleDealer')
        .where('vehicleDealer.userId = :userId', { userId: user.id });
    } else if (user.role === UserRole.FINANCIERA) {
      query.innerJoin('appraiser.financeCompany', 'appraiserFinanceCompany')
        .where('appraiserFinanceCompany.userId = :userId', { userId: user.id });
    }

    // Aplicar filtros adicionales
    if (filters?.vehicleId) {
      query.andWhere('appraisal.vehicleId = :vehicleId', { vehicleId: filters.vehicleId });
    }

    if (filters?.appraiserId) {
      query.andWhere('appraisal.appraiserId = :appraiserId', { appraiserId: filters.appraiserId });
    }

    if (filters?.financeApplicationId) {
      query.andWhere('appraisal.financeApplicationId = :financeApplicationId', { 
        financeApplicationId: filters.financeApplicationId 
      });
    }

    return query.getMany();
  }

  async findOne(id: string): Promise<Appraisal> {
    const appraisal = await this.appraisalRepository.findOne({
      where: { id },
      relations: [
        'vehicle',
        'vehicle.dealer',
        'appraiser',
        'appraiser.user',
        'appraiser.financeCompany',
        'financeApplication',
      ],
    });

    if (!appraisal) {
      throw new NotFoundException('Tasación no encontrada');
    }

    return appraisal;
  }

  async findByVehicle(vehicleId: string): Promise<Appraisal[]> {
    return this.appraisalRepository.find({
      where: { vehicleId },
      relations: ['appraiser', 'appraiser.user', 'appraiser.financeCompany'],
      order: { createdAt: 'DESC' },
    });
  }

  async findByApplication(financeApplicationId: string): Promise<Appraisal[]> {
    return this.appraisalRepository.find({
      where: { financeApplicationId },
      relations: ['vehicle', 'appraiser', 'appraiser.user'],
      order: { createdAt: 'DESC' },
    });
  }

  async update(id: string, updateDto: UpdateAppraisalDto, user: User): Promise<Appraisal> {
    const appraisal = await this.findOne(id);

    // Verificar permisos
    if (user.role === UserRole.TASADOR) {
      const userAppraiser = await this.appraisersService.findByUserId(user.id);
      if (appraisal.appraiserId !== userAppraiser.id) {
        throw new ForbiddenException('No puedes actualizar tasaciones de otro tasador');
      }
    }

    Object.assign(appraisal, updateDto);
    return this.appraisalRepository.save(appraisal);
  }

  async remove(id: string, user: User): Promise<void> {
    const appraisal = await this.findOne(id);

    // Verificar permisos
    if (user.role === UserRole.TASADOR) {
      const userAppraiser = await this.appraisersService.findByUserId(user.id);
      if (appraisal.appraiserId !== userAppraiser.id) {
        throw new ForbiddenException('No puedes eliminar tasaciones de otro tasador');
      }
    }

    await this.appraisalRepository.remove(appraisal);
  }

  async getAverageValue(vehicleId: string): Promise<number> {
    const result = await this.appraisalRepository
      .createQueryBuilder('appraisal')
      .select('AVG(appraisal.appraisedValue)', 'avg')
      .where('appraisal.vehicleId = :vehicleId', { vehicleId })
      .getRawOne();

    return result?.avg || 0;
  }
}
