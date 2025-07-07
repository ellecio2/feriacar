import { IsEmail, IsNotEmpty, IsString, MinLength, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterGpsProviderDto {
  // Datos del usuario
  @ApiProperty({ example: 'gps@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'password123' })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  password: string;

  @ApiProperty({ example: 'Luis' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ example: 'Hernández' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ example: '809-555-1234', required: false })
  @IsString()
  @IsOptional()
  phone?: string;

  // Datos del proveedor GPS
  @ApiProperty({ example: 'GPS Seguro RD' })
  @IsString()
  @IsNotEmpty()
  companyName: string;

  @ApiProperty({ example: '130789456' })
  @IsString()
  @IsNotEmpty()
  rnc: string;
}
