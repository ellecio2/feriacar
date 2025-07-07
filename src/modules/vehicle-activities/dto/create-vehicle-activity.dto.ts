import { IsNotEmpty, IsString, IsUUID, IsOptional, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateVehicleActivityDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsUUID()
  @IsNotEmpty()
  vehicleId: string;

  @ApiProperty({ example: 'view' })
  @IsString()
  @IsNotEmpty()
  activityType: string;

  @ApiProperty({ example: { source: 'qr_scan', location: 'feria' }, required: false })
  @IsObject()
  @IsOptional()
  metadata?: any;
}
