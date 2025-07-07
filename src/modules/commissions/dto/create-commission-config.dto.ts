import { IsNotEmpty, IsEnum, IsNumber, Min, Max, IsBoolean, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { SaleType } from '../../../common/enums';

export class CreateCommissionConfigDto {
  @ApiProperty({ enum: SaleType, example: SaleType.FINANCIAMIENTO })
  @IsEnum(SaleType)
  @IsNotEmpty()
  saleType: SaleType;

  @ApiProperty({ example: 5.0, description: 'Porcentaje de comisión' })
  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  @Max(100)
  commissionPercentage: number;

  @ApiProperty({ example: true, default: true, required: false })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
