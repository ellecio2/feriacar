import { IsNotEmpty, IsString, IsUUID, IsNumber, IsEnum, Min, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { SaleType } from '../../../common/enums';

export class CreateSaleDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsUUID()
  @IsNotEmpty()
  vehicleId: string;

  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsUUID()
  @IsNotEmpty()
  clientId: string;

  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsUUID()
  @IsNotEmpty()
  dealerId: string;

  @ApiProperty({ enum: SaleType, example: SaleType.FINANCIAMIENTO })
  @IsEnum(SaleType)
  @IsNotEmpty()
  saleType: SaleType;

  @ApiProperty({ example: 1500000.00 })
  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  salePrice: number;

  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000', required: false })
  @IsUUID()
  @IsOptional()
  financeApplicationId?: string;
}
