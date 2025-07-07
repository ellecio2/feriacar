import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GpsProvidersService } from './gps-providers.service';
import { GpsProvidersController } from './gps-providers.controller';
import { GpsProvider } from './entities/gps-provider.entity';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([GpsProvider]),
    forwardRef(() => UsersModule),
  ],
  controllers: [GpsProvidersController],
  providers: [GpsProvidersService],
  exports: [GpsProvidersService],
})
export class GpsProvidersModule {}
