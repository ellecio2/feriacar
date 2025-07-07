import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SearchService } from './search.service';
import { SearchController } from './search.controller';
import { Vehicle } from '../vehicles/entities/vehicle.entity';
import { User } from '../users/entities/user.entity';
import { VehicleActivitiesModule } from '../vehicle-activities/vehicle-activities.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Vehicle, User]),
    VehicleActivitiesModule,
  ],
  controllers: [SearchController],
  providers: [SearchService],
  exports: [SearchService],
})
export class SearchModule {}
