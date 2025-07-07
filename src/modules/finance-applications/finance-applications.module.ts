import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FinanceApplicationsService } from './finance-applications.service';
import { FinanceApplicationsController } from './finance-applications.controller';
import { FinanceApplication } from './entities/finance-application.entity';
import { CoDebtor } from './entities/co-debtor.entity';
import { Reference } from './entities/reference.entity';
import { ClientsModule } from '../clients/clients.module';
import { VehiclesModule } from '../vehicles/vehicles.module';
import { FinanceCompaniesModule } from '../finance-companies/finance-companies.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([FinanceApplication, CoDebtor, Reference]),
    ClientsModule,
    VehiclesModule,
    FinanceCompaniesModule,
  ],
  controllers: [FinanceApplicationsController],
  providers: [FinanceApplicationsService],
  exports: [FinanceApplicationsService],
})
export class FinanceApplicationsModule {}
