import { ApiProperty } from '@nestjs/swagger';

export class SaleStatsDto {
  @ApiProperty()
  totalSales: number;

  @ApiProperty()
  totalRevenue: number;

  @ApiProperty()
  totalCommissions: number;

  @ApiProperty()
  salesByType: {
    financiamiento: number;
    efectivo: number;
    transferencia: number;
  };

  @ApiProperty()
  revenueByType: {
    financiamiento: number;
    efectivo: number;
    transferencia: number;
  };

  @ApiProperty()
  commissionsByType: {
    financiamiento: number;
    efectivo: number;
    transferencia: number;
  };
}
