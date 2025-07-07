import { IsNotEmpty, IsString, IsNumber, IsOptional, Min, Max, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateDealerDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsUUID()
  @IsNotEmpty()
  userId: string;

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
