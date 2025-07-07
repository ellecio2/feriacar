import { IsEmail, IsNotEmpty, IsString, MinLength, IsOptional, IsNumber, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDealerDto {
  // Datos del usuario
  @ApiProperty({ example: 'dealer@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'password123' })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  password: string;

  @ApiProperty({ example: 'Juan' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ example: 'Pérez' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ example: '809-555-1234', required: false })
  @IsString()
  @IsOptional()
  phone?: string;

  // Datos del dealer
  @ApiProperty({ example: 'Auto Ventas Del Este' })
  @IsString()
  @IsNotEmpty()
  companyName: string;

  @ApiProperty({ example: '130123456' })
  @IsString()
  @IsNotEmpty()
  rnc: string;

  @ApiProperty({ example: 'Av. Venezuela #123, Santo Domingo', required: false })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiProperty({ example: 5.0, required: false, minimum: 0, maximum: 100 })
  @IsNumber()
  @IsOptional()
  @Min(0)
  @Max(100)
  commissionRate?: number;
}
