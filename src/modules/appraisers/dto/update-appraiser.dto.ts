import { PartialType, OmitType } from '@nestjs/swagger';
import { CreateAppraiserDto } from './create-appraiser.dto';

export class UpdateAppraiserDto extends PartialType(
  OmitType(CreateAppraiserDto, ['userId'] as const),
) {}
