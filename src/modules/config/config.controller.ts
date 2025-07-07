import { Controller, Get, Post, Body, Param, Patch, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ConfigService as NestConfigService } from '@nestjs/config';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../../common/enums';
import { RolesGuard } from '../auth/guards/roles.guard';

interface SystemConfig {
  fairName: string;
  fairDates: {
    start: string;
    end: string;
  };
  features: {
    whatsappEnabled: boolean;
    aiEnabled: boolean;
    gpsRequired: boolean;
  };
  limits: {
    maxVehiclesPerDealer: number;
    maxImagesPerVehicle: number;
    maxFileSize: number;
  };
}

@ApiTags('Configuración')
@ApiBearerAuth()
@Controller('config')
@UseGuards(RolesGuard)
export class ConfigController {
  private systemConfig: SystemConfig = {
    fairName: 'Feria de Vehículos RD',
    fairDates: {
      start: '2025-02-01',
      end: '2025-02-28',
    },
    features: {
      whatsappEnabled: true,
      aiEnabled: true,
      gpsRequired: true,
    },
    limits: {
      maxVehiclesPerDealer: 100,
      maxImagesPerVehicle: 20,
      maxFileSize: 10 * 1024 * 1024, // 10MB
    },
  };

  constructor(private readonly configService: NestConfigService) {}

  @Get('system')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Obtener configuración del sistema' })
  getSystemConfig() {
    return this.systemConfig;
  }

  @Patch('system')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Actualizar configuración del sistema' })
  updateSystemConfig(@Body() updates: Partial<SystemConfig>) {
    this.systemConfig = { ...this.systemConfig, ...updates };
    return this.systemConfig;
  }

  @Get('public')
  @ApiOperation({ summary: 'Obtener configuración pública' })
  getPublicConfig() {
    return {
      fairName: this.systemConfig.fairName,
      fairDates: this.systemConfig.fairDates,
      features: {
        whatsappEnabled: this.systemConfig.features.whatsappEnabled,
      },
    };
  }

  @Get('environment')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Obtener variables de entorno (sin valores sensibles)' })
  getEnvironment() {
    return {
      nodeEnv: this.configService.get('NODE_ENV'),
      port: this.configService.get('PORT'),
      database: {
        host: this.configService.get('DB_HOST'),
        port: this.configService.get('DB_PORT'),
        database: this.configService.get('DB_DATABASE'),
      },
      features: {
        twilioConfigured: !!this.configService.get('TWILIO_ACCOUNT_SID'),
      },
    };
  }
}
