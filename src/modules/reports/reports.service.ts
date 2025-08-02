import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Sale } from '../sales/entities/sale.entity';
import { Vehicle } from '../vehicles/entities/vehicle.entity';
import { FinanceApplication } from '../finance-applications/entities/finance-application.entity';
import { VehicleActivity } from '../vehicle-activities/entities/vehicle-activity.entity';
import { ReportFiltersDto } from './dto/report-filters.dto';
import { DateUtils } from '../../common/utils/date.utils';
import { NumberUtils } from '../../common/utils/number.utils';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Sale)
    private readonly saleRepository: Repository<Sale>,
    @InjectRepository(Vehicle)
    private readonly vehicleRepository: Repository<Vehicle>,
    @InjectRepository(FinanceApplication)
    private readonly financeApplicationRepository: Repository<FinanceApplication>,
    @InjectRepository(VehicleActivity)
    private readonly vehicleActivityRepository: Repository<VehicleActivity>,
  ) {}

  async getDashboardStats(filters: ReportFiltersDto): Promise<any> {
    const dateFilter = this.getDateFilter(filters);
    
    const [
      salesStats,
      vehicleStats,
      financeStats,
      activityStats,
    ] = await Promise.all([
      this.getSalesStats(dateFilter, filters),
      this.getVehicleStats(filters),
      this.getFinanceStats(dateFilter, filters),
      this.getActivityStats(dateFilter),
    ]);

    return {
      period: {
        start: filters.startDate || 'all time',
        end: filters.endDate || 'now',
      },
      sales: salesStats,
      vehicles: vehicleStats,
      financing: financeStats,
      activity: activityStats,
      generatedAt: new Date(),
    };
  }

  private async getSalesStats(dateFilter: any, filters: ReportFiltersDto): Promise<any> {
    const query = this.saleRepository.createQueryBuilder('sale');

    if (dateFilter) {
      query.where({ createdAt: dateFilter });
    }

    if (filters.dealerId) {
      query.andWhere('sale.dealerId = :dealerId', { dealerId: filters.dealerId });
    }

    if (filters.saleType) {
      query.andWhere('sale.saleType = :saleType', { saleType: filters.saleType });
    }

    const sales = await query.getMany();

    const stats = {
      total: sales.length,
      totalRevenue: 0,
      totalCommissions: 0,
      averageSalePrice: 0,
      byType: {
        financiamiento: { count: 0, revenue: 0, commissions: 0 },
        efectivo: { count: 0, revenue: 0, commissions: 0 },
        transferencia: { count: 0, revenue: 0, commissions: 0 },
      },
      topDealers: [] as any[],
      monthlySales: {} as Record<string, any>,
    };

    // Calcular estadísticas
    sales.forEach(sale => {
      stats.totalRevenue += Number(sale.salePrice);
      stats.totalCommissions += Number(sale.commissionAmount);

      const type = sale.saleType.toLowerCase() as keyof typeof stats.byType;
      stats.byType[type].count++;
      stats.byType[type].revenue += Number(sale.salePrice);
      stats.byType[type].commissions += Number(sale.commissionAmount);

      // Agrupar por mes
      const month = DateUtils.formatDate(new Date(sale.createdAt), 'MM/YYYY');
      if (!stats.monthlySales[month]) {
        stats.monthlySales[month] = { count: 0, revenue: 0 };
      }
      stats.monthlySales[month].count++;
      stats.monthlySales[month].revenue += Number(sale.salePrice);
    });

    if (stats.total > 0) {
      stats.averageSalePrice = stats.totalRevenue / stats.total;
    }

    // Top dealers
    if (!filters.dealerId) {
      const dealerSales = await this.getTopDealers(dateFilter);
      stats.topDealers = dealerSales.slice(0, 5);
    }

    return stats;
  }

  private async getVehicleStats(filters: ReportFiltersDto): Promise<any> {
    const query = this.vehicleRepository.createQueryBuilder('vehicle');

    if (filters.dealerId) {
      query.where('vehicle.dealerId = :dealerId', { dealerId: filters.dealerId });
    }

    const vehicles = await query.getMany();

    const stats = {
      total: vehicles.length,
      byStatus: {} as Record<string, number>,
      byBrand: {} as Record<string, number>,
      averagePrice: 0,
      priceRange: {
        min: 0,
        max: 0,
      },
      mostViewed: [] as any[],
    };

    let totalPrice = 0;
    let minPrice = Infinity;
    let maxPrice = 0;

    vehicles.forEach(vehicle => {
      // Por estado
      stats.byStatus[vehicle.status] = (stats.byStatus[vehicle.status] || 0) + 1;

      // Por marca
      stats.byBrand[vehicle.brand] = (stats.byBrand[vehicle.brand] || 0) + 1;

      // Precios
      const price = Number(vehicle.price);
      totalPrice += price;
      if (price < minPrice) minPrice = price;
      if (price > maxPrice) maxPrice = price;
    });

    if (stats.total > 0) {
      stats.averagePrice = totalPrice / stats.total;
      stats.priceRange.min = minPrice;
      stats.priceRange.max = maxPrice;
    }

    // Más vistos
    const mostViewed = vehicles
      .sort((a, b) => b.viewsCount - a.viewsCount)
      .slice(0, 10)
      .map(v => ({
        id: v.id,
        vehicle: `${v.brand} ${v.model} ${v.year}`,
        views: v.viewsCount,
        scans: v.scansCount,
      }));

    stats.mostViewed = mostViewed;

    return stats;
  }

  private async getFinanceStats(dateFilter: any, filters: ReportFiltersDto): Promise<any> {
    const query = this.financeApplicationRepository.createQueryBuilder('app');

    if (dateFilter) {
      query.where({ createdAt: dateFilter });
    }

    if (filters.financeCompanyId) {
      query.andWhere('app.financeCompanyId = :financeCompanyId', { 
        financeCompanyId: filters.financeCompanyId 
      });
    }

    const applications = await query.getMany();

    const stats = {
      total: applications.length,
      byStatus: {} as Record<string, number>,
      approvalRate: 0,
      averageAmount: 0,
      totalFinanced: 0,
      averageProcessingTime: 0,
    };

    let totalAmount = 0;
    let approvedCount = 0;
    let totalProcessingHours = 0;
    let processedCount = 0;

    applications.forEach(app => {
      // Por estado
      stats.byStatus[app.status] = (stats.byStatus[app.status] || 0) + 1;

      // Montos
      const amount = Number(app.requestedAmount);
      totalAmount += amount;

      if (app.status === 'aprobado') {
        approvedCount++;
        stats.totalFinanced += amount;
      }

      // Tiempo de procesamiento
      if (app.status !== 'pendiente' && app.updatedAt) {
        const processingTime = new Date(app.updatedAt).getTime() - new Date(app.createdAt).getTime();
        totalProcessingHours += processingTime / (1000 * 60 * 60); // Convertir a horas
        processedCount++;
      }
    });

    if (stats.total > 0) {
      stats.averageAmount = totalAmount / stats.total;
      stats.approvalRate = (approvedCount / stats.total) * 100;
    }

    if (processedCount > 0) {
      stats.averageProcessingTime = totalProcessingHours / processedCount;
    }

    return stats;
  }

  private async getActivityStats(dateFilter: any): Promise<any> {
    const query = this.vehicleActivityRepository.createQueryBuilder('activity');

    if (dateFilter) {
      query.where({ createdAt: dateFilter });
    }

    const activities = await query.getMany();

    const stats = {
      total: activities.length,
      byType: {} as Record<string, number>,
      uniqueUsers: new Set<string>(),
      peakHours: {} as Record<number, number>,
      conversionFunnel: {
        views: 0,
        inquiries: 0,
        applications: 0,
        sales: 0,
      },
    };

    activities.forEach(activity => {
      // Por tipo
      stats.byType[activity.activityType] = (stats.byType[activity.activityType] || 0) + 1;

      // Usuarios únicos
      if (activity.userId) {
        stats.uniqueUsers.add(activity.userId);
      }

      // Horas pico
      const hour = new Date(activity.createdAt).getHours();
      stats.peakHours[hour] = (stats.peakHours[hour] || 0) + 1;

      // Funnel
      switch (activity.activityType) {
        case 'view':
          stats.conversionFunnel.views++;
          break;
        case 'inquiry':
          stats.conversionFunnel.inquiries++;
          break;
        case 'finance_application':
          stats.conversionFunnel.applications++;
          break;
      }
    });

    return {
      ...stats,
      uniqueUsers: stats.uniqueUsers.size,
    };
  }

  private async getTopDealers(dateFilter: any): Promise<any[]> {
    const query = this.saleRepository.createQueryBuilder('sale')
      .leftJoinAndSelect('sale.dealer', 'dealer')
      .select('dealer.id', 'dealerId')
      .addSelect('dealer.companyName', 'companyName')
      .addSelect('COUNT(sale.id)', 'salesCount')
      .addSelect('SUM(sale.salePrice)', 'totalRevenue')
      .addSelect('SUM(sale.commissionAmount)', 'totalCommissions')
      .groupBy('dealer.id')
      .addGroupBy('dealer.companyName')
      .orderBy('salesCount', 'DESC');

    if (dateFilter) {
      query.where({ createdAt: dateFilter });
    }

    const results = await query.getRawMany();

    return results.map(r => ({
      dealerId: r.dealerId,
      companyName: r.companyName,
      salesCount: parseInt(r.salesCount),
      totalRevenue: parseFloat(r.totalRevenue),
      totalCommissions: parseFloat(r.totalCommissions),
    }));
  }

  private getDateFilter(filters: ReportFiltersDto): any {
    if (filters.startDate && filters.endDate) {
      return Between(
        DateUtils.startOfDay(new Date(filters.startDate)),
        DateUtils.endOfDay(new Date(filters.endDate))
      );
    }
    return null;
  }

  async generateSalesReport(filters: ReportFiltersDto): Promise<any> {
    const dateFilter = this.getDateFilter(filters);
    
    const query = this.saleRepository.createQueryBuilder('sale')
      .leftJoinAndSelect('sale.vehicle', 'vehicle')
      .leftJoinAndSelect('sale.client', 'client')
      .leftJoinAndSelect('client.user', 'clientUser')
      .leftJoinAndSelect('sale.dealer', 'dealer')
      .leftJoinAndSelect('dealer.user', 'dealerUser');

    if (dateFilter) {
      query.where({ createdAt: dateFilter });
    }

    if (filters.dealerId) {
      query.andWhere('sale.dealerId = :dealerId', { dealerId: filters.dealerId });
    }

    const sales = await query.getMany();

    const report = {
      summary: {
        totalSales: sales.length,
        totalRevenue: 0,
        totalCommissions: 0,
        period: {
          start: filters.startDate || 'all time',
          end: filters.endDate || 'now',
        },
      },
      details: sales.map(sale => ({
        id: sale.id,
        date: sale.createdAt,
        vehicle: `${sale.vehicle.brand} ${sale.vehicle.model} ${sale.vehicle.year}`,
        client: sale.client.user?.fullName || 'Cliente sin usuario',
        dealer: sale.dealer.companyName,
        type: sale.saleType,
        price: NumberUtils.formatCurrency(Number(sale.salePrice)),
        commission: NumberUtils.formatCurrency(Number(sale.commissionAmount)),
      })),
    };

    // Calcular totales
    sales.forEach(sale => {
      report.summary.totalRevenue += Number(sale.salePrice);
      report.summary.totalCommissions += Number(sale.commissionAmount);
    });

    return report;
  }

  async getConversionReport(filters: ReportFiltersDto): Promise<any> {
    const dateFilter = this.getDateFilter(filters);

    // Obtener actividades únicas por vehículo
    const vehicleActivities = await this.vehicleActivityRepository
      .createQueryBuilder('activity')
      .select('activity.vehicleId')
      .addSelect('activity.activityType')
      .addSelect('COUNT(DISTINCT activity.userId)', 'uniqueUsers')
      .where(dateFilter ? { createdAt: dateFilter } : {})
      .groupBy('activity.vehicleId')
      .addGroupBy('activity.activityType')
      .getRawMany();

    // Obtener ventas
    const salesQuery = this.saleRepository.createQueryBuilder('sale');
    if (dateFilter) {
      salesQuery.where({ createdAt: dateFilter });
    }
    const sales = await salesQuery.getMany();

    // Procesar datos
    const vehicleStats = new Map<string, any>();

    vehicleActivities.forEach(activity => {
      if (!vehicleStats.has(activity.vehicleId)) {
        vehicleStats.set(activity.vehicleId, {
          views: 0,
          inquiries: 0,
          applications: 0,
          sold: false,
        });
      }

      const stats = vehicleStats.get(activity.vehicleId);
      
      switch (activity.activityType) {
        case 'view':
          stats.views = parseInt(activity.uniqueUsers);
          break;
        case 'inquiry':
          stats.inquiries = parseInt(activity.uniqueUsers);
          break;
        case 'finance_application':
          stats.applications = parseInt(activity.uniqueUsers);
          break;
      }
    });

    // Marcar vehículos vendidos
    sales.forEach(sale => {
      if (vehicleStats.has(sale.vehicleId)) {
        vehicleStats.get(sale.vehicleId).sold = true;
      }
    });

    // Calcular tasas de conversión
    let totalViews = 0;
    let totalInquiries = 0;
    let totalApplications = 0;
    let totalSold = 0;

    vehicleStats.forEach(stats => {
      totalViews += stats.views;
      totalInquiries += stats.inquiries;
      totalApplications += stats.applications;
      if (stats.sold) totalSold++;
    });

    return {
      funnel: {
        views: totalViews,
        inquiries: totalInquiries,
        applications: totalApplications,
        sales: totalSold,
      },
      conversionRates: {
        viewToInquiry: totalViews > 0 ? (totalInquiries / totalViews) * 100 : 0,
        inquiryToApplication: totalInquiries > 0 ? (totalApplications / totalInquiries) * 100 : 0,
        applicationToSale: totalApplications > 0 ? (totalSold / totalApplications) * 100 : 0,
        overallConversion: totalViews > 0 ? (totalSold / totalViews) * 100 : 0,
      },
      vehicleCount: vehicleStats.size,
      period: {
        start: filters.startDate || 'all time',
        end: filters.endDate || 'now',
      },
    };
  }
}
