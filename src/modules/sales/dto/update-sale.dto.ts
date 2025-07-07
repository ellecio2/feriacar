import { IsOptional, IsNumber, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateSaleDto {
  @ApiProperty({ example: 1500000.00, required: false })
  @IsNumber()
  @IsOptional()
  @Min(0)
  salePrice?: number;
}
