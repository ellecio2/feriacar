import { ApiProperty } from '@nestjs/swagger';
import { VehicleStatus } from '../../../common/enums';

export class VehicleImageDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  imageUrl: string;

  @ApiProperty()
  isPrimary: boolean;
}

export class DealerInfoDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  companyName: string;

  @ApiProperty()
  phone: string;

  @ApiProperty()
  address: string;
}

export class InsuranceQuoteDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  insuranceCompanyId: string;

  @ApiProperty()
  insuranceCompanyName: string;

  @ApiProperty()
  coverageType: string;

  @ApiProperty()
  monthlyPremium: number;

  @ApiProperty()
  monthlyPremiumFormatted: string;

  @ApiProperty()
  annualPremium: number;

  @ApiProperty()
  annualPremiumFormatted: string;
}

export class MonthlyPaymentOptionDto {
  @ApiProperty()
  months: number;

  @ApiProperty()
  monthlyPayment: number;

  @ApiProperty()
  totalPayment: number;

  @ApiProperty()
  totalInterest: number;
}

export class FinancingOptionDto {
  @ApiProperty()
  financeCompanyId: string;

  @ApiProperty()
  financeCompanyName: string;

  @ApiProperty()
  interestRate: number;

  @ApiProperty()
  maxFinanceMonths: number;

  @ApiProperty({ type: [MonthlyPaymentOptionDto] })
  monthlyPayments: MonthlyPaymentOptionDto[];
}

export class VehicleAnalyticsDto {
  @ApiProperty()
  viewsToday: number;

  @ApiProperty()
  uniqueViewers: number;

  @ApiProperty()
  inquiries: number;

  @ApiProperty()
  financeApplications: number;

  @ApiProperty()
  interestLevel: string;

  @ApiProperty()
  priceComparison: any;
}

export class FairInfoDto {
  @ApiProperty()
  isOpen: boolean;

  @ApiProperty()
  closingTime: string;

  @ApiProperty()
  servicesAvailable: {
    financing: boolean;
    insurance: boolean;
    gps: boolean;
    testDrive: boolean;
  };
}

export class VehicleInfoDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  brand: string;

  @ApiProperty()
  model: string;

  @ApiProperty()
  year: number;

  @ApiProperty()
  mileage: number;

  @ApiProperty()
  condition: string;

  @ApiProperty()
  price: number;

  @ApiProperty()
  priceFormatted: string;

  @ApiProperty({ enum: VehicleStatus })
  status: VehicleStatus;

  @ApiProperty()
  viewsCount: number;

  @ApiProperty()
  scansCount: number;
}

export class VehicleMarketplaceDto {
  @ApiProperty({ type: VehicleInfoDto })
  vehicle: VehicleInfoDto;

  @ApiProperty({ type: [VehicleImageDto] })
  images: VehicleImageDto[];

  @ApiProperty({ type: DealerInfoDto })
  dealer: DealerInfoDto;

  @ApiProperty({ type: [InsuranceQuoteDto] })
  insuranceQuotes: InsuranceQuoteDto[];

  @ApiProperty({ type: [FinancingOptionDto] })
  financingOptions: FinancingOptionDto[];

  @ApiProperty({ type: VehicleAnalyticsDto })
  analytics: VehicleAnalyticsDto;

  @ApiProperty({ type: FairInfoDto })
  fairInfo: FairInfoDto;
}
