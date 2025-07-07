import { IsNotEmpty, IsString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateGpsProviderDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsUUID()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({ example: 'GPS Seguro RD' })
  @IsString()
  @IsNotEmpty()
  companyName: string;

  @ApiProperty({ example: '130789456' })
  @IsString()
  @IsNotEmpty()
  rnc: string;
}
