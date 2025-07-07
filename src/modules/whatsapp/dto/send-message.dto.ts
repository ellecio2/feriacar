import { IsNotEmpty, IsString, IsOptional, IsUUID, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SendMessageDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000', required: false })
  @IsUUID()
  @IsOptional()
  recipientId?: string;

  @ApiProperty({ example: '+18095551234' })
  @IsString()
  @IsNotEmpty()
  recipientPhone: string;

  @ApiProperty({ example: 'Hola! Tu solicitud de financiamiento ha sido aprobada.' })
  @IsString()
  @IsNotEmpty()
  messageContent: string;

  @ApiProperty({ example: 'finance_approved', required: false })
  @IsString()
  @IsOptional()
  messageType?: string;

  @ApiProperty({ example: { template: 'finance_approved', applicationId: '123', vehicleId: '456' }, required: false })
  @IsObject()
  @IsOptional()
  metadata?: any;
}
