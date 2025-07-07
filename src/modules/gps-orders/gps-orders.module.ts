import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GpsOrdersService } from './gps-orders.service';
import { GpsOrdersController } from './gps-orders.controller';
import { GpsOrder } from './entities/gps-order.entity';
import { SalesModule } from '../sales/sales.module';
import { GpsProvidersModule } from '../gps-providers/gps-providers.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { ClientsModule } from '../clients/clients.module';
import { DealersModule } from '../dealers/dealers.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([GpsOrder]),
    forwardRef(() => SalesModule),
    GpsProvidersModule,
    NotificationsModule,
    ClientsModule,
    DealersModule,
  ],
  controllers: [GpsOrdersController],
  providers: [GpsOrdersService],
  exports: [GpsOrdersService],
})
export class GpsOrdersModule {}
