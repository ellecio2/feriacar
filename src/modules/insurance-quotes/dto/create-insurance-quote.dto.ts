import { IsNotEmpty, IsString, IsUUID, IsNumber, Min, IsBoolean, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateInsuranceQuoteDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsUUID()
  @IsNotEmpty()
  vehicleId: string;

  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsUUID()
  @IsNotEmpty()
  insuranceCompanyId: string;

  @ApiProperty({ example: 'Cobertura Completa' })
  @IsString()
  @IsNotEmpty()
  coverageType: string;

  @ApiProperty({ example: 120000.00 })
  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  annualPremium: number;

  @ApiProperty({ example: 10000.00 })
  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  monthlyPremium: number;

  @ApiProperty({ example: true, default: true, required: false })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
