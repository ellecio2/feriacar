import { IsNotEmpty, IsString, IsNumber, IsEnum, IsOptional, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { VehicleStatus } from '../../../common/enums';

export class CreateVehicleDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsString()
  @IsNotEmpty()
  dealerId: string;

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

  @ApiProperty({ example: 'Excelente' })
  @IsString()
  @IsNotEmpty()
  condition: string;

  @ApiProperty({ example: 1500000.00 })
  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  price: number;

  @ApiProperty({ enum: VehicleStatus, default: VehicleStatus.DISPONIBLE, required: false })
  @IsEnum(VehicleStatus)
  @IsOptional()
  status?: VehicleStatus;
}
