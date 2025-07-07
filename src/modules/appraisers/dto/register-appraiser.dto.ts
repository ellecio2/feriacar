import { IsEmail, IsNotEmpty, IsString, MinLength, IsOptional, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterAppraiserDto {
  // Datos del usuario
  @ApiProperty({ example: 'tasador@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'password123' })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  password: string;

  @ApiProperty({ example: 'Pedro' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ example: 'Gómez' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ example: '809-555-1234', required: false })
  @IsString()
  @IsOptional()
  phone?: string;

  // Datos del tasador
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000', required: false })
  @IsUUID()
  @IsOptional()
  financeCompanyId?: string;

  @ApiProperty({ example: 'LIC-12345', required: false })
  @IsString()
  @IsOptional()
  licenseNumber?: string;
}
