import { IsNotEmpty, IsString, IsUUID, IsNumber, Min, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAppraisalDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsUUID()
  @IsNotEmpty()
  vehicleId: string;

  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsUUID()
  @IsNotEmpty()
  appraiserId: string;

  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000', required: false })
  @IsUUID()
  @IsOptional()
  financeApplicationId?: string;

  @ApiProperty({ example: 1200000.00 })
  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  appraisedValue: number;

  @ApiProperty({ example: 'Vehículo en excelente estado, todos los documentos en regla', required: false })
  @IsString()
  @IsOptional()
  notes?: string;
}
