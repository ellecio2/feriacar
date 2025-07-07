import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Vehicle } from '../vehicles/entities/vehicle.entity';
import { User } from '../users/entities/user.entity';
import { VehicleSearchDto } from './dto/vehicle-search.dto';
import { VehicleActivitiesService } from '../vehicle-activities/vehicle-activities.service';

@Injectable()
export class SearchService {
  constructor(
    @InjectRepository(Vehicle)
    private readonly vehicleRepository: Repository<Vehicle>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly vehicleActivitiesService: VehicleActivitiesService,
  ) {}

  async searchVehicles(searchDto: VehicleSearchDto, user?: User): Promise<any> {
    const query = this.vehicleRepository.createQueryBuilder('vehicle')
      .leftJoinAndSelect('vehicle.dealer', 'dealer')
      .leftJoinAndSelect('dealer.user', 'dealerUser');

    // Búsqueda general
    if (searchDto.search) {
      query.where(
        '(LOWER(vehicle.brand) LIKE LOWER(:search) OR ' +
        'LOWER(vehicle.model) LIKE LOWER(:search) OR ' +
        'CAST(vehicle.year AS TEXT) LIKE :search)',
        { search: `%${searchDto.search}%` }
      );
    }

    // Filtros específicos
    if (searchDto.brand) {
      query.andWhere('LOWER(vehicle.brand) = LOWER(:brand)', { brand: searchDto.brand });
    }

    if (searchDto.model) {
      query.andWhere('LOWER(vehicle.model) = LOWER(:model)', { model: searchDto.model });
    }

    if (searchDto.yearMin) {
      query.andWhere('vehicle.year >= :yearMin', { yearMin: searchDto.yearMin });
    }

    if (searchDto.yearMax) {
      query.andWhere('vehicle.year <= :yearMax', { yearMax: searchDto.yearMax });
    }

    if (searchDto.priceMin) {
      query.andWhere('vehicle.price >= :priceMin', { priceMin: searchDto.priceMin });
    }

    if (searchDto.priceMax) {
      query.andWhere('vehicle.price <= :priceMax', { priceMax: searchDto.priceMax });
    }

    if (searchDto.mileageMax) {
      query.andWhere('vehicle.mileage <= :mileageMax', { mileageMax: searchDto.mileageMax });
    }

    if (searchDto.status) {
      query.andWhere('vehicle.status = :status', { status: searchDto.status });
    }

    if (searchDto.dealerId) {
      query.andWhere('vehicle.dealerId = :dealerId', { dealerId: searchDto.dealerId });
    }

    // Ordenamiento
    const sortBy = searchDto.sortBy || 'createdAt';
    const sortOrder = searchDto.sortOrder || 'DESC';
    query.orderBy(`vehicle.${sortBy}`, sortOrder);

    const vehicles = await query.getMany();

    // Registrar actividad de búsqueda si hay usuario
    if (user && searchDto.search) {
      await this.trackSearchActivity(searchDto, user, vehicles.length);
    }

    // Enriquecer con datos adicionales
    const enrichedVehicles = await Promise.all(
      vehicles.map(async (vehicle) => {
        const insights = await this.vehicleActivitiesService.getPredictiveInsights(vehicle.id);
        return {
          ...vehicle,
          insights: {
            interestLevel: insights.interestLevel,
            estimatedSaleProbability: insights.estimatedSaleProbability,
          },
        };
      })
    );

    return {
      results: enrichedVehicles,
      total: enrichedVehicles.length,
      filters: searchDto,
    };
  }

  async getSearchSuggestions(query: string): Promise<any> {
    if (!query || query.length < 2) {
      return { suggestions: [] };
    }

    // Buscar marcas
    const brands = await this.vehicleRepository
      .createQueryBuilder('vehicle')
      .select('DISTINCT vehicle.brand', 'brand')
      .where('LOWER(vehicle.brand) LIKE LOWER(:query)', { query: `%${query}%` })
      .limit(5)
      .getRawMany();

    // Buscar modelos
    const models = await this.vehicleRepository
      .createQueryBuilder('vehicle')
      .select('DISTINCT vehicle.model', 'model')
      .where('LOWER(vehicle.model) LIKE LOWER(:query)', { query: `%${query}%` })
      .limit(5)
      .getRawMany();

    return {
      suggestions: [
        ...brands.map(b => ({ type: 'brand', value: b.brand })),
        ...models.map(m => ({ type: 'model', value: m.model })),
      ],
    };
  }

  async getFilterOptions(): Promise<any> {
    const [brands, years, priceRange, conditions] = await Promise.all([
      this.getUniqueBrands(),
      this.getYearRange(),
      this.getPriceRange(),
      this.getUniqueConditions(),
    ]);

    return {
      brands,
      years,
      priceRange,
      conditions,
    };
  }

  private async getUniqueBrands(): Promise<string[]> {
    const result = await this.vehicleRepository
      .createQueryBuilder('vehicle')
      .select('DISTINCT vehicle.brand', 'brand')
      .orderBy('vehicle.brand', 'ASC')
      .getRawMany();

    return result.map(r => r.brand);
  }

  private async getYearRange(): Promise<{ min: number; max: number }> {
    const result = await this.vehicleRepository
      .createQueryBuilder('vehicle')
      .select('MIN(vehicle.year)', 'min')
      .addSelect('MAX(vehicle.year)', 'max')
      .getRawOne();

    return {
      min: result?.min || new Date().getFullYear(),
      max: result?.max || new Date().getFullYear(),
    };
  }

  private async getPriceRange(): Promise<{ min: number; max: number }> {
    const result = await this.vehicleRepository
      .createQueryBuilder('vehicle')
      .select('MIN(vehicle.price)', 'min')
      .addSelect('MAX(vehicle.price)', 'max')
      .getRawOne();

    return {
      min: result?.min || 0,
      max: result?.max || 0,
    };
  }

  private async getUniqueConditions(): Promise<string[]> {
    const result = await this.vehicleRepository
      .createQueryBuilder('vehicle')
      .select('DISTINCT vehicle.condition', 'condition')
      .orderBy('vehicle.condition', 'ASC')
      .getRawMany();

    return result.map(r => r.condition);
  }

  private async trackSearchActivity(
    searchDto: VehicleSearchDto,
    user: User,
    resultsCount: number,
  ): Promise<void> {
    // Aquí podrías guardar las búsquedas para análisis
    // Por ejemplo, en una tabla de search_history
    console.log('Search tracked:', {
      userId: user.id,
      query: searchDto.search,
      filters: searchDto,
      resultsCount,
      timestamp: new Date(),
    });
  }

  async searchUsers(query?: string, role?: string): Promise<User[]> {
    const queryBuilder = this.userRepository.createQueryBuilder('user');

    if (query) {
      queryBuilder.where(
        '(LOWER(user.email) LIKE LOWER(:query) OR ' +
        'LOWER(user.firstName) LIKE LOWER(:query) OR ' +
        'LOWER(user.lastName) LIKE LOWER(:query))',
        { query: `%${query}%` }
      );
    }

    if (role) {
      queryBuilder.andWhere('user.role = :role', { role });
    }

    return queryBuilder
      .select(['user.id', 'user.email', 'user.firstName', 'user.lastName', 'user.role'])
      .limit(20)
      .getMany();
  }
}
