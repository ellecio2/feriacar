import { IsNotEmpty, IsString, IsUUID, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateInsuranceCompanyDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsUUID()
  @IsNotEmpty()
  userId: string;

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
