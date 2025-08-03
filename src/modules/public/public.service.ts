import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { VehiclesService } from '../vehicles/vehicles.service';
import { InsuranceQuotesService } from '../insurance-quotes/insurance-quotes.service';
import { FinanceCompaniesService } from '../finance-companies/finance-companies.service';
import { VehicleActivitiesService } from '../vehicle-activities/vehicle-activities.service';
import { ActivityType } from '../vehicle-activities/vehicle-activities.service';
import { VehicleMarketplaceDto } from './dto/vehicle-marketplace.dto';
import { CalculateFinancingDto } from './dto/calculate-financing.dto';
import { NumberUtils } from '../../common/utils/number.utils';

interface AmortizationRow {
  month: number;
  payment: string;
  principal: string;
  interest: string;
  balance: string;
}

@Injectable()
export class PublicService {
  constructor(
    private readonly vehiclesService: VehiclesService,
    private readonly insuranceQuotesService: InsuranceQuotesService,
    private readonly financeCompaniesService: FinanceCompaniesService,
    private readonly vehicleActivitiesService: VehicleActivitiesService,
  ) {}

  async getVehicleMarketplace(vehicleId: string, userId?: string): Promise<VehicleMarketplaceDto> {
    // Registrar actividad de vista
    await this.vehicleActivitiesService.trackActivity({
      vehicleId,
      activityType: ActivityType.VIEW,
      metadata: { source: 'marketplace' },
    });

    // Obtener información del vehículo
    const vehicle = await this.vehiclesService.findOne(vehicleId);
    
    // Obtener imágenes del vehículo
    const images = await this.vehiclesService.getImages(vehicleId);
    
    // Obtener cotizaciones de seguro activas
    const insuranceQuotes = await this.insuranceQuotesService.findByVehicle(vehicleId, true);
    
    // Obtener todas las financieras disponibles
    const financeCompanies = await this.financeCompaniesService.findAll();
    
    // Obtener estadísticas de actividad
    const activityStats = await this.vehicleActivitiesService.getActivityStats(vehicleId, 7);
    
    // Calcular opciones de financiamiento para cada financiera
    const financingOptions = financeCompanies.map(company => {
      const monthlyPayments = [12, 24, 36, 48, 60, 72, 84].map(months => {
        const payment = this.financeCompaniesService.calculateMonthlyPayment(
          vehicle.price,
          company.baseInterestRate || 12,
          months
        );
        
        return {
          months,
          monthlyPayment: payment,
          totalPayment: payment * months,
          totalInterest: (payment * months) - vehicle.price,
        };
      });

      return {
        financeCompanyId: company.id,
        financeCompanyName: company.companyName,
        interestRate: company.baseInterestRate || 12,
        maxFinanceMonths: company.maxFinanceMonths || 84,
        monthlyPayments,
      };
    });

    // Obtener información del dealer
    const dealerInfo = {
      id: vehicle.dealer.id,
      companyName: vehicle.dealer.companyName,
      phone: vehicle.dealer.user.phone,
      address: vehicle.dealer.address,
    };

    // Calcular analytics
    const analytics = {
      viewsToday: activityStats.totalActivities,
      uniqueViewers: activityStats.uniqueUsers,
      inquiries: activityStats.byType[ActivityType.INQUIRY] || 0,
      financeApplications: activityStats.byType[ActivityType.FINANCE_APPLICATION] || 0,
      interestLevel: this.calculateInterestLevel(activityStats),
      priceComparison: await this.getPriceComparison(vehicle),
    };

    return {
      vehicle: {
        id: vehicle.id,
        brand: vehicle.brand,
        model: vehicle.model,
        year: vehicle.year,
        mileage: vehicle.mileage,
        condition: vehicle.condition,
        price: vehicle.price,
        priceFormatted: NumberUtils.formatCurrency(vehicle.price),
        status: vehicle.status,
        viewsCount: vehicle.viewsCount,
        scansCount: vehicle.scansCount,
      },
      images: images.map(img => ({
        id: img.id,
        imageUrl: img.imageUrl,
        isPrimary: img.isPrimary,
      })),
      dealer: dealerInfo,
      insuranceQuotes: insuranceQuotes.map(quote => ({
        id: quote.id,
        insuranceCompanyId: quote.insuranceCompanyId,
        insuranceCompanyName: quote.insuranceCompany.companyName,
        coverageType: quote.coverageType,
        monthlyPremium: quote.monthlyPremium,
        monthlyPremiumFormatted: NumberUtils.formatCurrency(quote.monthlyPremium),
        annualPremium: quote.annualPremium,
        annualPremiumFormatted: NumberUtils.formatCurrency(quote.annualPremium),
      })),
      financingOptions,
      analytics,
      fairInfo: {
        isOpen: this.isFairOpen(),
        closingTime: this.getFairClosingTime(),
        servicesAvailable: {
          financing: true,
          insurance: true,
          gps: true,
          testDrive: true,
        },
      },
    };
  }

  async calculateFinancing(calculateDto: CalculateFinancingDto): Promise<any> {
    // Registrar actividad de uso de calculadora
    await this.vehicleActivitiesService.trackActivity({
      vehicleId: calculateDto.vehicleId,
      activityType: ActivityType.PRICE_CALCULATOR_USE,
      metadata: {
        downPayment: calculateDto.downPayment,
        months: calculateDto.months,
        financeCompanyId: calculateDto.financeCompanyId,
      },
    });

    const vehicle = await this.vehiclesService.findOne(calculateDto.vehicleId);
    const financeCompany = calculateDto.financeCompanyId
      ? await this.financeCompaniesService.findOne(calculateDto.financeCompanyId)
      : null;

    const interestRate = financeCompany?.baseInterestRate || calculateDto.interestRate || 12;
    const amountToFinance = vehicle.price - (calculateDto.downPayment || 0);

    if (amountToFinance <= 0) {
      throw new BadRequestException('El inicial no puede ser mayor o igual al precio del vehículo');
    }

    const monthlyPayment = this.financeCompaniesService.calculateMonthlyPayment(
      amountToFinance,
      interestRate,
      calculateDto.months
    );

    const totalPayment = monthlyPayment * calculateDto.months;
    const totalInterest = totalPayment - amountToFinance;

    // Calcular tabla de amortización simplificada
    const amortizationTable = this.calculateAmortizationTable(
      amountToFinance,
      interestRate,
      calculateDto.months,
      monthlyPayment
    );

    return {
      vehicle: {
        id: vehicle.id,
        description: `${vehicle.brand} ${vehicle.model} ${vehicle.year}`,
        price: vehicle.price,
        priceFormatted: NumberUtils.formatCurrency(vehicle.price),
      },
      calculation: {
        vehiclePrice: vehicle.price,
        vehiclePriceFormatted: NumberUtils.formatCurrency(vehicle.price),
        downPayment: calculateDto.downPayment || 0,
        downPaymentFormatted: NumberUtils.formatCurrency(calculateDto.downPayment || 0),
        downPaymentPercentage: ((calculateDto.downPayment || 0) / vehicle.price) * 100,
        amountToFinance,
        amountToFinanceFormatted: NumberUtils.formatCurrency(amountToFinance),
        interestRate,
        months: calculateDto.months,
        monthlyPayment,
        monthlyPaymentFormatted: NumberUtils.formatCurrency(monthlyPayment),
        totalPayment,
        totalPaymentFormatted: NumberUtils.formatCurrency(totalPayment),
        totalInterest,
        totalInterestFormatted: NumberUtils.formatCurrency(totalInterest),
      },
      financeCompany: financeCompany ? {
        id: financeCompany.id,
        name: financeCompany.companyName,
        interestRate: financeCompany.baseInterestRate,
        maxMonths: financeCompany.maxFinanceMonths,
      } : null,
      amortizationPreview: amortizationTable.slice(0, 6), // Primeros 6 meses
      comparison: await this.getFinancingComparison(
        vehicle.price,
        calculateDto.downPayment || 0,
        calculateDto.months
      ),
    };
  }

  private calculateAmortizationTable(
    principal: number,
    annualRate: number,
    months: number,
    monthlyPayment: number
  ): AmortizationRow[] {
    const monthlyRate = annualRate / 100 / 12;
    let balance = principal;
    const table: AmortizationRow[] = [];

    for (let month = 1; month <= Math.min(months, 12); month++) {
      const interestPayment = balance * monthlyRate;
      const principalPayment = monthlyPayment - interestPayment;
      balance -= principalPayment;

      table.push({
        month,
        payment: NumberUtils.formatCurrency(monthlyPayment),
        principal: NumberUtils.formatCurrency(principalPayment),
        interest: NumberUtils.formatCurrency(interestPayment),
        balance: NumberUtils.formatCurrency(Math.max(0, balance)),
      });
    }

    return table;
  }

  private async getFinancingComparison(
    vehiclePrice: number,
    downPayment: number,
    months: number
  ): Promise<any[]> {
    const financeCompanies = await this.financeCompaniesService.findAll();
    const amountToFinance = vehiclePrice - downPayment;

    return financeCompanies
      .filter(company => (company.maxFinanceMonths || 84) >= months)
      .map(company => {
        const monthlyPayment = this.financeCompaniesService.calculateMonthlyPayment(
          amountToFinance,
          company.baseInterestRate || 12,
          months
        );

        return {
          financeCompanyId: company.id,
          financeCompanyName: company.companyName,
          interestRate: company.baseInterestRate || 12,
          monthlyPayment,
          monthlyPaymentFormatted: NumberUtils.formatCurrency(monthlyPayment),
          totalPayment: monthlyPayment * months,
          totalPaymentFormatted: NumberUtils.formatCurrency(monthlyPayment * months),
        };
      })
      .sort((a, b) => a.monthlyPayment - b.monthlyPayment);
  }

  private calculateInterestLevel(stats: any): string {
    const score = 
      (stats.totalActivities * 1) +
      ((stats.byType[ActivityType.INQUIRY] || 0) * 5) +
      ((stats.byType[ActivityType.FINANCE_APPLICATION] || 0) * 10) +
      ((stats.byType[ActivityType.PRICE_CALCULATOR_USE] || 0) * 3);

    if (score >= 50) return 'muy_alto';
    if (score >= 30) return 'alto';
    if (score >= 15) return 'medio';
    if (score >= 5) return 'bajo';
    return 'muy_bajo';
  }

  private async getPriceComparison(vehicle: any): Promise<any> {
    // En producción, esto compararía con vehículos similares
    // Por ahora retornamos datos de ejemplo
    const avgPrice = vehicle.price * 1.05;
    const difference = vehicle.price - avgPrice;
    const percentageDiff = (difference / avgPrice) * 100;

    return {
      averageMarketPrice: avgPrice,
      averageMarketPriceFormatted: NumberUtils.formatCurrency(avgPrice),
      priceDifference: difference,
      priceDifferenceFormatted: NumberUtils.formatCurrency(Math.abs(difference)),
      percentageDifference: Math.abs(percentageDiff),
      pricePosition: difference < 0 ? 'below_market' : difference > 0 ? 'above_market' : 'at_market',
      recommendation: difference < 0 ? 'Excelente precio' : 'Precio competitivo',
    };
  }

  private isFairOpen(): boolean {
    const now = new Date();
    const hour = now.getHours();
    const dayOfWeek = now.getDay();

    // Feria abierta de 9 AM a 8 PM todos los días
    return hour >= 9 && hour < 20;
  }

  private getFairClosingTime(): string {
    const now = new Date();
    const closingTime = new Date(now);
    closingTime.setHours(20, 0, 0, 0);
    
    if (now.getHours() >= 20) {
      // Si ya cerró, mostrar horario de mañana
      closingTime.setDate(closingTime.getDate() + 1);
      closingTime.setHours(9, 0, 0, 0);
      return `Abrimos mañana a las ${closingTime.toLocaleTimeString('es-DO', { hour: '2-digit', minute: '2-digit' })}`;
    }
    
    return closingTime.toLocaleTimeString('es-DO', { hour: '2-digit', minute: '2-digit' });
  }
}
