import { IsNotEmpty, IsUUID, IsNumber, Min, IsOptional, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCoDebtorDto {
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

export class CreateReferenceDto {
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

export class CreateFinanceApplicationDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsUUID()
  @IsNotEmpty()
  clientId: string;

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

  @ApiProperty({ type: [CreateCoDebtorDto], required: false })
  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => CreateCoDebtorDto)
  coDebtors?: CreateCoDebtorDto[];

  @ApiProperty({ type: [CreateReferenceDto], required: false })
  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => CreateReferenceDto)
  references?: CreateReferenceDto[];
}
