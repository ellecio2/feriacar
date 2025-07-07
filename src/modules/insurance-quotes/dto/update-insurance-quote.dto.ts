import { PartialType, OmitType } from '@nestjs/swagger';
import { CreateInsuranceQuoteDto } from './create-insurance-quote.dto';

export class UpdateInsuranceQuoteDto extends PartialType(
  OmitType(CreateInsuranceQuoteDto, ['vehicleId', 'insuranceCompanyId'] as const),
) {}
