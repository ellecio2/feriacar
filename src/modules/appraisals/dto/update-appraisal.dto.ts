import { PartialType, OmitType } from '@nestjs/swagger';
import { CreateAppraisalDto } from './create-appraisal.dto';

export class UpdateAppraisalDto extends PartialType(
  OmitType(CreateAppraisalDto, ['vehicleId', 'appraiserId', 'financeApplicationId'] as const),
) {}
