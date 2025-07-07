import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CacheModule } from '@nestjs/cache-manager';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import databaseConfig from './config/database.config';

// Módulos de funcionalidad
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { DealersModule } from './modules/dealers/dealers.module';
import { ClientsModule } from './modules/clients/clients.module';
import { VehiclesModule } from './modules/vehicles/vehicles.module';
import { InsuranceCompaniesModule } from './modules/insurance-companies/insurance-companies.module';
import { FinanceCompaniesModule } from './modules/finance-companies/finance-companies.module';
import { InsuranceQuotesModule } from './modules/insurance-quotes/insurance-quotes.module';
import { FinanceApplicationsModule } from './modules/finance-applications/finance-applications.module';
import { AppraisersModule } from './modules/appraisers/appraisers.module';
import { GpsProvidersModule } from './modules/gps-providers/gps-providers.module';
import { AppraisalsModule } from './modules/appraisals/appraisals.module';
import { CommissionsModule } from './modules/commissions/commissions.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { SalesModule } from './modules/sales/sales.module';
import { GpsOrdersModule } from './modules/gps-orders/gps-orders.module';
import { DocumentsModule } from './modules/documents/documents.module';
import { VehicleActivitiesModule } from './modules/vehicle-activities/vehicle-activities.module';
import { WhatsappModule } from './modules/whatsapp/whatsapp.module';
import { ReportsModule } from './modules/reports/reports.module';
import { SearchModule } from './modules/search/search.module';
import { HealthModule } from './modules/health/health.module';
import { ConfigModule as SystemConfigModule } from './modules/config/config.module';
import { PublicModule } from './modules/public/public.module';
import { CacheService } from './modules/cache/cache.service';

// Guards
import { JwtAuthGuard } from './modules/auth/guards/jwt-auth.guard';

@Module({
  imports: [
    // Configuración
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig],
      envFilePath: '.env',
    }),
    
    // Cache
    CacheModule.register({
      isGlobal: true,
      ttl: 60, // segundos
      max: 100, // máximo número de items en cache
    }),
    
    // Base de datos
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        ...configService.get('database'),
      }),
      inject: [ConfigService],
    }),
    
    // Módulos del sistema
    AuthModule,
    UsersModule,
    DealersModule,
    ClientsModule,
    VehiclesModule,
    InsuranceCompaniesModule,
    FinanceCompaniesModule,
    InsuranceQuotesModule,
    FinanceApplicationsModule,
    AppraisersModule,
    GpsProvidersModule,
    AppraisalsModule,
    CommissionsModule,
    NotificationsModule,
    SalesModule,
    GpsOrdersModule,
    DocumentsModule,
    VehicleActivitiesModule,
    WhatsappModule,
    ReportsModule,
    SearchModule,
    HealthModule,
    SystemConfigModule,
    PublicModule, // Nuevo módulo público
  ],
  controllers: [AppController],
  providers: [
    AppService,
    CacheService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
  exports: [CacheService],
})
export class AppModule {}
