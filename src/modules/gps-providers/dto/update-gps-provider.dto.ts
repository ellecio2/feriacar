import { PartialType, OmitType } from '@nestjs/swagger';
import { CreateGpsProviderDto } from './create-gps-provider.dto';

export class UpdateGpsProviderDto extends PartialType(
  OmitType(CreateGpsProviderDto, ['userId', 'rnc'] as const),
) {}
