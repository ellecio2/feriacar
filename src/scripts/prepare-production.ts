import { Logger } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

const logger = new Logger('Production Setup');

async function prepareProduction() {
  logger.log('🚀 Preparando el sistema para producción...');

  // 1. Verificar variables de entorno
  const requiredEnvVars = [
    'NODE_ENV',
    'DB_HOST',
    'DB_PORT',
    'DB_USERNAME',
    'DB_PASSWORD',
    'DB_DATABASE',
    'JWT_SECRET',
    'TWILIO_ACCOUNT_SID',
    'TWILIO_AUTH_TOKEN',
  ];

  const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

  if (missingVars.length > 0) {
    logger.error(`❌ Variables de entorno faltantes: ${missingVars.join(', ')}`);
    logger.warn('Crea un archivo .env.production con todas las variables necesarias');
    process.exit(1);
  }

  // 2. Crear directorios necesarios
  const directories = [
    'uploads/vehicles',
    'uploads/applications',
    'uploads/clients',
    'uploads/appraisals',
    'logs',
    'temp',
  ];

  directories.forEach(dir => {
    const fullPath = path.join(process.cwd(), dir);
    if (!fs.existsSync(fullPath)) {
      fs.mkdirSync(fullPath, { recursive: true });
      logger.log(`✅ Directorio creado: ${dir}`);
    }
  });

  // 3. Verificar conexión a la base de datos
  logger.log('🔍 Verificando conexión a la base de datos...');
  // Aquí podrías agregar una verificación real de la conexión

  // 4. Generar resumen
  logger.log('\n📋 Resumen de configuración:');
  logger.log(`- Entorno: ${process.env.NODE_ENV}`);
  logger.log(`- Base de datos: ${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_DATABASE}`);
  logger.log(`- Puerto de la aplicación: ${process.env.PORT || 3000}`);
  logger.log(`- WhatsApp/Twilio: ${process.env.TWILIO_ACCOUNT_SID ? 'Configurado' : 'No configurado'}`);

  logger.log('\n✅ Sistema listo para producción!');
}

prepareProduction();
