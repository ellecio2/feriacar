import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { CommissionsService } from '../modules/commissions/commissions.service';
import { Logger } from '@nestjs/common';

async function bootstrap() {
  const logger = new Logger('SystemInit');
  const app = await NestFactory.createApplicationContext(AppModule);
  
  try {
    logger.log('🚀 Inicializando sistema...');

    // Inicializar configuraciones de comisiones
    const commissionsService = app.get(CommissionsService);
    await commissionsService.initializeDefaults();
    logger.log('✅ Comisiones por defecto inicializadas');

    // Aquí puedes agregar más inicializaciones necesarias

    logger.log('✅ Sistema inicializado correctamente');
  } catch (error) {
    logger.error('❌ Error durante la inicialización:', error);
  } finally {
    await app.close();
  }
}

bootstrap();
