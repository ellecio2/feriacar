import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InsuranceQuotesService } from './insurance-quotes.service';
import { InsuranceQuotesController } from './insurance-quotes.controller';
import { InsuranceQuote } from './entities/insurance-quote.entity';
import { VehiclesModule } from '../vehicles/vehicles.module';
import { InsuranceCompaniesModule } from '../insurance-companies/insurance-companies.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([InsuranceQuote]),
    VehiclesModule,
    InsuranceCompaniesModule,
  ],
  controllers: [InsuranceQuotesController],
  providers: [InsuranceQuotesService],
  exports: [InsuranceQuotesService],
})
export class InsuranceQuotesModule {}
