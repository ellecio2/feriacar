import { IsNotEmpty, IsUUID, IsOptional, IsDateString, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateGpsOrderDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsUUID()
  @IsNotEmpty()
  saleId: string;

  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsUUID()
  @IsNotEmpty()
  gpsProviderId: string;

  @ApiProperty({ example: '2025-01-15T10:00:00Z', required: false })
  @IsDateString()
  @IsOptional()
  installationDate?: string;
}
