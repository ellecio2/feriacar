import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SalesService } from './sales.service';
import { SalesController } from './sales.controller';
import { Sale } from './entities/sale.entity';
import { VehiclesModule } from '../vehicles/vehicles.module';
import { ClientsModule } from '../clients/clients.module';
import { DealersModule } from '../dealers/dealers.module';
import { FinanceApplicationsModule } from '../finance-applications/finance-applications.module';
import { CommissionsModule } from '../commissions/commissions.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Sale]),
    VehiclesModule,
    ClientsModule,
    DealersModule,
    forwardRef(() => FinanceApplicationsModule),
    CommissionsModule,
    forwardRef(() => NotificationsModule),
  ],
  controllers: [SalesController],
  providers: [SalesService],
  exports: [SalesService],
})
export class SalesModule {}
