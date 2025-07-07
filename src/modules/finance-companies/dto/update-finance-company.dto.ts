import { PartialType, OmitType } from '@nestjs/swagger';
import { CreateFinanceCompanyDto } from './create-finance-company.dto';

export class UpdateFinanceCompanyDto extends PartialType(
  OmitType(CreateFinanceCompanyDto, ['userId', 'rnc'] as const),
) {}
