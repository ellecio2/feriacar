import { IsOptional, IsDateString, IsString, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateGpsOrderDto {
  @ApiProperty({ example: '2025-01-15T10:00:00Z', required: false })
  @IsDateString()
  @IsOptional()
  installationDate?: string;

  @ApiProperty({ example: 'GPS-12345-ABCDE', required: false })
  @IsString()
  @IsOptional()
  deviceSerial?: string;

  @ApiProperty({ example: true, required: false })
  @IsBoolean()
  @IsOptional()
  isInstalled?: boolean;
}
