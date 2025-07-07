import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VehicleActivitiesService } from './vehicle-activities.service';
import { VehicleActivitiesController } from './vehicle-activities.controller';
import { VehicleActivity } from './entities/vehicle-activity.entity';
import { VehiclesModule } from '../vehicles/vehicles.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([VehicleActivity]),
    VehiclesModule,
  ],
  controllers: [VehicleActivitiesController],
  providers: [VehicleActivitiesService],
  exports: [VehicleActivitiesService],
})
export class VehicleActivitiesModule {}
