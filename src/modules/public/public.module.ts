import { Module } from '@nestjs/common';
import { PublicController } from './public.controller';
import { PublicService } from './public.service';
import { VehiclesModule } from '../vehicles/vehicles.module';
import { InsuranceQuotesModule } from '../insurance-quotes/insurance-quotes.module';
import { FinanceCompaniesModule } from '../finance-companies/finance-companies.module';
import { VehicleActivitiesModule } from '../vehicle-activities/vehicle-activities.module';

@Module({
  imports: [
    VehiclesModule,
    InsuranceQuotesModule,
    FinanceCompaniesModule,
    VehicleActivitiesModule,
  ],
  controllers: [PublicController],
  providers: [PublicService],
})
export class PublicModule {}
