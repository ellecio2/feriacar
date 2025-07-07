import { IsNotEmpty, IsString, IsUUID, IsOptional, IsDateString, IsNumber, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateClientDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsUUID()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({ example: '00112345678' })
  @IsString()
  @IsNotEmpty()
  cedula: string;

  @ApiProperty({ example: '1990-01-15', required: false })
  @IsDateString()
  @IsOptional()
  birthDate?: string;

  @ApiProperty({ example: 'Calle Principal #123, Santo Domingo', required: false })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiProperty({ example: 'Empresa ABC', required: false })
  @IsString()
  @IsOptional()
  workplace?: string;

  @ApiProperty({ example: 50000.00, required: false })
  @IsNumber()
  @IsOptional()
  @Min(0)
  monthlyIncome?: number;
}
