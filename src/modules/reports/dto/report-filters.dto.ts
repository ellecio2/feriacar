import { IsOptional, IsDateString, IsUUID, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { SaleType } from '../../../common/enums';

export class ReportFiltersDto {
  @ApiProperty({ required: false })
  @IsDateString()
  @IsOptional()
  startDate?: string;

  @ApiProperty({ required: false })
  @IsDateString()
  @IsOptional()
  endDate?: string;

  @ApiProperty({ required: false })
  @IsUUID()
  @IsOptional()
  dealerId?: string;

  @ApiProperty({ required: false })
  @IsUUID()
  @IsOptional()
  financeCompanyId?: string;

  @ApiProperty({ required: false, enum: SaleType })
  @IsEnum(SaleType)
  @IsOptional()
  saleType?: SaleType;
}
