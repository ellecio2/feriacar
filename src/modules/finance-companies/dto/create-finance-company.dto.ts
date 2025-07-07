import { IsNotEmpty, IsString, IsUUID, IsOptional, IsNumber, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateFinanceCompanyDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsUUID()
  @IsNotEmpty()
  userId: string;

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
