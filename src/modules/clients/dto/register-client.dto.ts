import { IsEmail, IsNotEmpty, IsString, MinLength, IsOptional, IsDateString, IsNumber, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterClientDto {
  // Datos del usuario
  @ApiProperty({ example: 'cliente@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'password123' })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  password: string;

  @ApiProperty({ example: 'María' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ example: 'García' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ example: '809-555-1234', required: false })
  @IsString()
  @IsOptional()
  phone?: string;

  // Datos del cliente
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
