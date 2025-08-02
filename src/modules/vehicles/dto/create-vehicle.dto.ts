import { IsNotEmpty, IsString, IsNumber, IsEnum, IsOptional, IsBoolean, Min, Max } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { VehicleStatus } from '../../../common/enums';

export class CreateVehicleDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000', required: false })
  @IsString()
  @IsOptional()
  dealerId?: string;

  @ApiProperty({ example: 'Toyota' })
  @IsString()
  @IsNotEmpty()
  brand: string;

  @ApiProperty({ example: 'Corolla' })
  @IsString()
  @IsNotEmpty()
  model: string;

  @ApiProperty({ example: 2022 })
  @IsNumber()
  @IsNotEmpty()
  @Min(1900)
  @Max(new Date().getFullYear() + 1)
  year: number;

  @ApiProperty({ example: 25000 })
  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  mileage: number;

  @ApiProperty({ example: 'Excelente', required: false })
  @IsString()
  @IsOptional()
  condition?: string;

  // Campos opcionales
  @ApiProperty({ example: 'ABC123', required: false })
  @IsString()
  @IsOptional()
  plate?: string;

  @ApiProperty({ example: 'Rojo', required: false })
  @IsString()
  @IsOptional()
  color?: string;

  @ApiProperty({ example: 'gasolina', required: false })
  @IsString()
  @IsOptional()
  fuelType?: string;

  @ApiProperty({ example: 'gasolina', required: false })
  @IsString()
  @IsOptional()
  fuel_type?: string;

  @ApiProperty({ example: 'manual', required: false })
  @IsString()
  @IsOptional()
  transmission?: string;

  @ApiProperty({ example: '2.0L', required: false })
  @IsString()
  @IsOptional()
  engine?: string;

  @ApiProperty({ example: 4, required: false })
  @IsNumber()
  @IsOptional()
  @Transform(({ value }) => Number(value))
  doors?: number;

  @ApiProperty({ example: 5, required: false })
  @IsNumber()
  @IsOptional()
  @Transform(({ value }) => Number(value))
  seats?: number;

  @ApiProperty({ example: 1400000.00, required: false })
  @IsNumber()
  @Min(0)
  @IsOptional()
  currentPrice?: number;

  @ApiProperty({ example: 1400000.00, required: false })
  @IsNumber()
  @Min(0)
  @IsOptional()
  current_price?: number;

  @ApiProperty({ example: 1300000.00, required: false })
  @IsNumber()
  @Min(0)
  @IsOptional()
  minAcceptablePrice?: number;

  @ApiProperty({ example: 1300000.00, required: false })
  @IsNumber()
  @Min(0)
  @IsOptional()
  min_acceptable_price?: number;

  @ApiProperty({ example: 1500000.00, required: false })
  @IsNumber()
  @Min(0)
  @IsOptional()
  originalPrice?: number;

  @ApiProperty({ example: 1500000.00, required: false })
  @IsNumber()
  @Min(0)
  @IsOptional()
  original_price?: number;

  @ApiProperty({ example: false, required: false })
  @IsBoolean()
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true' || value.toLowerCase() === 'sí' || value.toLowerCase() === 'si';
    }
    return Boolean(value);
  })
  accident?: boolean;

  @ApiProperty({ example: 'Descripción detallada del accidente...', required: false })
  @IsString()
  @IsOptional()
  accidentDescription?: string;

  @ApiProperty({ example: '', required: false })
  @IsString()
  @IsOptional()
  accidentHistory?: string;

  @ApiProperty({ example: 'Descripción del vehículo...', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 1, required: false })
  @IsNumber()
  @IsOptional()
  @Transform(({ value }) => Number(value))
  previousOwners?: number;

  @ApiProperty({ 
    enum: VehicleStatus, 
    default: VehicleStatus.DISPONIBLE, 
    required: false,
    description: 'Status values: disponible, en_evaluacion, reservado, vendido_financiado, vendido_cash, entregado'
  })
  @IsEnum(VehicleStatus)
  @IsOptional()
  @Transform(({ value }) => value?.toLowerCase())
  status?: VehicleStatus;
}