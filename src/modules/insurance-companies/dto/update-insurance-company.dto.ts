import { PartialType, OmitType } from '@nestjs/swagger';
import { CreateInsuranceCompanyDto } from './create-insurance-company.dto';

export class UpdateInsuranceCompanyDto extends PartialType(
  OmitType(CreateInsuranceCompanyDto, ['userId', 'rnc'] as const),
) {}
