import { IsEmail, IsNotEmpty, IsString, MinLength, IsOptional, IsNumber, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterFinanceCompanyDto {
  // Datos del usuario
  @ApiProperty({ example: 'financiera@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'password123' })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  password: string;

  @ApiProperty({ example: 'Carlos' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ example: 'Martínez' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ example: '809-555-1234', required: false })
  @IsString()
  @IsOptional()
  phone?: string;

  // Datos de la financiera
  @ApiProperty({ example: 'Banco Popular' })
  @IsString()
  @IsNotEmpty()
  companyName: string;

  @ApiProperty({ example: '101123456' })
  @IsString()
  @IsNotEmpty()
  rnc: string;

  @ApiProperty({ example: 12.5, required: false })
  @IsNumber()
  @IsOptional()
  @Min(0)
  @Max(100)
  interestRate?: number;

  @ApiProperty({ example: 84, required: false })
  @IsNumber()
  @IsOptional()
  @Min(1)
  @Max(120)
  maxFinanceMonths?: number;
}
