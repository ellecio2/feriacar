import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ConfirmInstallationDto {
  @ApiProperty({ example: 'GPS-12345-ABCDE' })
  @IsString()
  @IsNotEmpty()
  deviceSerial: string;
}
