import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppraisalsService } from './appraisals.service';
import { AppraisalsController } from './appraisals.controller';
import { Appraisal } from './entities/appraisal.entity';
import { VehiclesModule } from '../vehicles/vehicles.module';
import { AppraisersModule } from '../appraisers/appraisers.module';
import { FinanceApplicationsModule } from '../finance-applications/finance-applications.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Appraisal]),
    VehiclesModule,
    AppraisersModule,
    forwardRef(() => FinanceApplicationsModule),
  ],
  controllers: [AppraisalsController],
  providers: [AppraisalsService],
  exports: [AppraisalsService],
})
export class AppraisalsModule {}
