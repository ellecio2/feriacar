import { IsNotEmpty, IsString, IsUUID, IsNumber, IsOptional, Min, IsEmail, IsArray, ValidateNested, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePublicCoDebtorDto {
  @ApiProperty({ example: 'Juan' })
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ example: 'Pérez' })
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ example: '00112345678' })
  @IsNotEmpty()
  cedula: string;

  @ApiProperty({ example: '809-555-1234', required: false })
  @IsOptional()
  phone?: string;

  @ApiProperty({ example: 'Hermano', required: false })
  @IsOptional()
  relationship?: string;

  @ApiProperty({ example: 50000, required: false })
  @IsNumber()
  @IsOptional()
  @Min(0)
  monthlyIncome?: number;
}

export class CreatePublicReferenceDto {
  @ApiProperty({ example: 'María García' })
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: '809-555-5678' })
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ example: 'Jefe', required: false })
  @IsOptional()
  relationship?: string;

  @ApiProperty({ example: true })
  @IsNotEmpty()
  isWorkReference: boolean;
}

export class CreatePublicApplicationDto {
  // Datos del cliente (sin usuario)
  @ApiProperty({ example: 'Pedro' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ example: 'Martínez' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ example: '00112345678' })
  @IsString()
  @IsNotEmpty()
  cedula: string;

  @ApiProperty({ example: '809-555-1234' })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ example: 'cliente@example.com', required: false })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({ example: '1990-01-15', required: false })
  @IsDateString()
  @IsOptional()
  birthDate?: string;

  @ApiProperty({ example: 'Calle Principal #123, Santo Domingo' })
  @IsString()
  @IsNotEmpty()
  address: string;

  @ApiProperty({ example: 'Empresa ABC' })
  @IsString()
  @IsNotEmpty()
  workplace: string;

  @ApiProperty({ example: 50000 })
  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  monthlyIncome: number;

  // Datos de la aplicación
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsUUID()
  @IsNotEmpty()
  vehicleId: string;

  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsUUID()
  @IsNotEmpty()
  financeCompanyId: string;

  @ApiProperty({ example: 1500000 })
  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  requestedAmount: number;

  @ApiProperty({ example: 300000 })
  @IsNumber()
  @IsOptional()
  @Min(0)
  downPayment?: number;

  @ApiProperty({ example: 60 })
  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  financeMonths: number;

  @ApiProperty({ type: [CreatePublicCoDebtorDto], required: false })
  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => CreatePublicCoDebtorDto)
  coDebtors?: CreatePublicCoDebtorDto[];

  @ApiProperty({ type: [CreatePublicReferenceDto], required: false })
  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => CreatePublicReferenceDto)
  references?: CreatePublicReferenceDto[];
}
