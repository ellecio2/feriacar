import { IsNotEmpty, IsString, IsUUID, IsOptional, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateNotificationDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsUUID()
  @IsOptional()
  userId?: string;

  @ApiProperty({ example: 'Nueva Venta Confirmada' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'Se ha confirmado la venta del vehículo Toyota Corolla 2022' })
  @IsString()
  @IsNotEmpty()
  message: string;

  @ApiProperty({ example: 'sale_confirmed', required: false })
  @IsString()
  @IsOptional()
  type?: string;

  @ApiProperty({ example: { saleId: '123', vehicleId: '456' }, required: false })
  @IsObject()
  @IsOptional()
  metadata?: any;
}
