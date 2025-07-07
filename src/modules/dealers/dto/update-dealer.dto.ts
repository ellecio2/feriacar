import { PartialType, OmitType } from '@nestjs/swagger';
import { CreateDealerDto } from './create-dealer.dto';

export class UpdateDealerDto extends PartialType(
  OmitType(CreateDealerDto, ['userId', 'rnc'] as const),
) {}
