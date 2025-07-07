import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportsService } from './reports.service';
import { ReportsController } from './reports.controller';
import { Sale } from '../sales/entities/sale.entity';
import { Vehicle } from '../vehicles/entities/vehicle.entity';
import { FinanceApplication } from '../finance-applications/entities/finance-application.entity';
import { VehicleActivity } from '../vehicle-activities/entities/vehicle-activity.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Sale,
      Vehicle,
      FinanceApplication,
      VehicleActivity,
    ]),
  ],
  controllers: [ReportsController],
  providers: [ReportsService],
  exports: [ReportsService],
})
export class ReportsModule {}
