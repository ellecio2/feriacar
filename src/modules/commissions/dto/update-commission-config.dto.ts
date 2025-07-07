import { PartialType, OmitType } from '@nestjs/swagger';
import { CreateCommissionConfigDto } from './create-commission-config.dto';

export class UpdateCommissionConfigDto extends PartialType(
  OmitType(CreateCommissionConfigDto, ['saleType'] as const),
) {}
