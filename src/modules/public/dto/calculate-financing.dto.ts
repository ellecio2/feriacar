import { IsNotEmpty, IsUUID, IsNumber, IsOptional, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CalculateFinancingDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsUUID()
  @IsNotEmpty()
  vehicleId: string;

  @ApiProperty({ example: 300000, required: false })
  @IsNumber()
  @IsOptional()
  @Min(0)
  downPayment?: number;

  @ApiProperty({ example: 60 })
  @IsNumber()
  @IsNotEmpty()
  @Min(12)
  @Max(84)
  months: number;

  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000', required: false })
  @IsUUID()
  @IsOptional()
  financeCompanyId?: string;

  @ApiProperty({ example: 12.5, required: false })
  @IsNumber()
  @IsOptional()
  @Min(0)
  @Max(50)
  interestRate?: number;
}
