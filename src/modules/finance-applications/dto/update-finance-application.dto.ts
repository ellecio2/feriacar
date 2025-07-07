import { IsEnum, IsOptional, IsString, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ApplicationStatus } from '../../../common/enums';

export class UpdateFinanceApplicationDto {
  @ApiProperty({ enum: ApplicationStatus, required: false })
  @IsEnum(ApplicationStatus)
  @IsOptional()
  status?: ApplicationStatus;

  @ApiProperty({ example: 'Documentos incompletos', required: false })
  @IsString()
  @IsOptional()
  rejectionReason?: string;

  @ApiProperty({ example: 25000, required: false })
  @IsNumber()
  @IsOptional()
  monthlyPayment?: number;
}
