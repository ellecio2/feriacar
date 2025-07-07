import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { VehicleActivity } from './entities/vehicle-activity.entity';
import { CreateVehicleActivityDto } from './dto/create-vehicle-activity.dto';
import { User } from '../users/entities/user.entity';
import { VehiclesService } from '../vehicles/vehicles.service';

export enum ActivityType {
  VIEW = 'view',
  QR_SCAN = 'qr_scan',
  INQUIRY = 'inquiry',
  FINANCE_APPLICATION = 'finance_application',
  INSURANCE_QUOTE_VIEW = 'insurance_quote_view',
  PRICE_CALCULATOR_USE = 'price_calculator_use',
  IMAGE_VIEW = 'image_view',
  DOCUMENT_VIEW = 'document_view',
  SHARE = 'share',
  FAVORITE = 'favorite',
  COMPARISON = 'comparison',
}

@Injectable()
export class VehicleActivitiesService {
  constructor(
    @InjectRepository(VehicleActivity)
    private readonly activityRepository: Repository<VehicleActivity>,
    private readonly vehiclesService: VehiclesService,
  ) {}

  async trackActivity(
    createDto: CreateVehicleActivityDto,
    user?: User,
  ): Promise<VehicleActivity> {
    const activity = this.activityRepository.create({
      ...createDto,
      userId: user?.id,
    });

    const savedActivity = await this.activityRepository.save(activity);

    // Incrementar contadores en el vehículo según el tipo de actividad
    if (createDto.activityType === ActivityType.QR_SCAN) {
      await this.vehiclesService.incrementScanCount(createDto.vehicleId);
    } else if (createDto.activityType === ActivityType.VIEW) {
      await this.vehiclesService.incrementViewCount(createDto.vehicleId);
    }

    return savedActivity;
  }

  async getVehicleActivities(
    vehicleId: string,
    filters?: {
      activityType?: string;
      startDate?: Date;
      endDate?: Date;
      userId?: string;
    },
  ): Promise<VehicleActivity[]> {
    const query = this.activityRepository.createQueryBuilder('activity')
      .where('activity.vehicleId = :vehicleId', { vehicleId });

    if (filters?.activityType) {
      query.andWhere('activity.activityType = :activityType', { 
        activityType: filters.activityType 
      });
    }

    if (filters?.userId) {
      query.andWhere('activity.userId = :userId', { userId: filters.userId });
    }

    if (filters?.startDate && filters?.endDate) {
      query.andWhere('activity.createdAt BETWEEN :startDate AND :endDate', {
        startDate: filters.startDate,
        endDate: filters.endDate,
      });
    }

    return query.orderBy('activity.createdAt', 'DESC').getMany();
  }

  async getActivityStats(vehicleId: string, days: number = 30): Promise<any> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const activities = await this.activityRepository.find({
      where: {
        vehicleId,
        createdAt: Between(startDate, new Date()),
      },
    });

    // Calcular estadísticas
    const stats = {
      totalActivities: activities.length,
      byType: {} as Record<string, number>,
      uniqueUsers: new Set(activities.filter(a => a.userId).map(a => a.userId)).size,
      dailyAverage: activities.length / days,
      peakHours: this.calculatePeakHours(activities),
      conversionFunnel: this.calculateConversionFunnel(activities),
    };

    // Contar por tipo
    activities.forEach(activity => {
      stats.byType[activity.activityType] = (stats.byType[activity.activityType] || 0) + 1;
    });

    return stats;
  }

  private calculatePeakHours(activities: VehicleActivity[]): Record<number, number> {
    const hourCounts: Record<number, number> = {};
    
    activities.forEach(activity => {
      const hour = new Date(activity.createdAt).getHours();
      hourCounts[hour] = (hourCounts[hour] || 0) + 1;
    });

    return hourCounts;
  }

  private calculateConversionFunnel(activities: VehicleActivity[]): any {
    const userJourney: Record<string, Set<string>> = {};

    // Agrupar actividades por usuario
    activities.forEach(activity => {
      if (activity.userId) {
        if (!userJourney[activity.userId]) {
          userJourney[activity.userId] = new Set();
        }
        userJourney[activity.userId].add(activity.activityType);
      }
    });

    // Calcular conversión
    const totalUsers = Object.keys(userJourney).length;
    const funnel = {
      viewed: 0,
      inquired: 0,
      quotedInsurance: 0,
      appliedFinance: 0,
      conversionRate: 0,
    };

    Object.values(userJourney).forEach(activities => {
      if (activities.has(ActivityType.VIEW)) funnel.viewed++;
      if (activities.has(ActivityType.INQUIRY)) funnel.inquired++;
      if (activities.has(ActivityType.INSURANCE_QUOTE_VIEW)) funnel.quotedInsurance++;
      if (activities.has(ActivityType.FINANCE_APPLICATION)) funnel.appliedFinance++;
    });

    if (funnel.viewed > 0) {
      funnel.conversionRate = (funnel.appliedFinance / funnel.viewed) * 100;
    }

    return funnel;
  }

  async getHotVehicles(limit: number = 10): Promise<any[]> {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const result = await this.activityRepository
      .createQueryBuilder('activity')
      .select('activity.vehicleId', 'vehicleId')
      .addSelect('COUNT(*)', 'activityCount')
      .where('activity.createdAt > :date', { date: sevenDaysAgo })
      .groupBy('activity.vehicleId')
      .orderBy('activityCount', 'DESC')
      .limit(limit)
      .getRawMany();

    // Enriquecer con datos del vehículo
    const vehicles = await Promise.all(
      result.map(async (item) => {
        const vehicle = await this.vehiclesService.findOne(item.vehicleId);
        return {
          vehicle,
          activityCount: parseInt(item.activityCount),
          trend: 'high', // Aquí podrías calcular si está subiendo o bajando
        };
      }),
    );

    return vehicles;
  }

  async getPredictiveInsights(vehicleId: string): Promise<any> {
    const activities = await this.getVehicleActivities(vehicleId);
    const vehicle = await this.vehiclesService.findOne(vehicleId);
    
    // Análisis simple (en producción usarías ML)
    const insights = {
      interestLevel: this.calculateInterestLevel(activities),
      recommendedActions: [] as string[],
      priceOptimization: null as any,
      estimatedSaleProbability: 0,
    };

    // Calcular nivel de interés
    if (insights.interestLevel === 'high') {
      insights.estimatedSaleProbability = 75;
      insights.recommendedActions.push('Contactar al cliente interesado');
      insights.recommendedActions.push('Ofrecer test drive');
    } else if (insights.interestLevel === 'medium') {
      insights.estimatedSaleProbability = 40;
      insights.recommendedActions.push('Enviar más información');
      insights.recommendedActions.push('Considerar ajuste de precio');
      
      // Sugerir optimización de precio
      insights.priceOptimization = {
        currentPrice: vehicle.price,
        suggestedPrice: vehicle.price * 0.95, // 5% descuento
        reason: 'Interés medio con múltiples vistas sin conversión',
      };
    } else {
      insights.estimatedSaleProbability = 15;
      insights.recommendedActions.push('Mejorar fotos del vehículo');
      insights.recommendedActions.push('Revisar precio competitivo');
      insights.recommendedActions.push('Agregar más detalles a la descripción');
    }

    return insights;
  }

  private calculateInterestLevel(activities: VehicleActivity[]): 'low' | 'medium' | 'high' {
    const score = activities.reduce((acc, activity) => {
      const weights: Record<string, number> = {
        [ActivityType.VIEW]: 1,
        [ActivityType.QR_SCAN]: 2,
        [ActivityType.INQUIRY]: 5,
        [ActivityType.FINANCE_APPLICATION]: 10,
        [ActivityType.INSURANCE_QUOTE_VIEW]: 3,
        [ActivityType.PRICE_CALCULATOR_USE]: 4,
      };
      
      return acc + (weights[activity.activityType] || 0);
    }, 0);

    if (score >= 15) return 'high';
    if (score >= 5) return 'medium';
    return 'low';
  }
}
