import { IsEmail, IsNotEmpty, IsString, MinLength, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterInsuranceCompanyDto {
  // Datos del usuario
  @ApiProperty({ example: 'seguros@example.com' })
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

  @ApiProperty({ example: 'Rodríguez' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ example: '809-555-1234', required: false })
  @IsString()
  @IsOptional()
  phone?: string;

  // Datos de la aseguradora
  @ApiProperty({ example: 'Seguros Patria' })
  @IsString()
  @IsNotEmpty()
  companyName: string;

  @ApiProperty({ example: '130456789' })
  @IsString()
  @IsNotEmpty()
  rnc: string;

  @ApiProperty({ example: 'Juan Pérez', required: false })
  @IsString()
  @IsOptional()
  contactPerson?: string;
}
