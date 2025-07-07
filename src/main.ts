import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, Logger } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import * as express from 'express';
import { join } from 'path';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);
  
  // Configurar archivos estáticos para uploads
  app.use('/uploads', express.static(join(__dirname, '..', 'uploads')));
  
  // Configurar CORS
  app.enableCors({
    origin: process.env.CORS_ORIGIN?.split(',') || '*',
    credentials: true,
  });
  
  // Configurar pipes globales
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Configurar interceptores globales
  app.useGlobalInterceptors(new LoggingInterceptor());

  // Configurar filtros globales
  app.useGlobalFilters(new AllExceptionsFilter());
  
  // Configurar Swagger
  const config = new DocumentBuilder()
    .setTitle('Feria de Vehículos API')
    .setDescription('API para el sistema de gestión de feria de vehículos')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('Autenticación', 'Endpoints de autenticación y autorización')
    .addTag('Usuarios', 'Gestión de usuarios del sistema')
    .addTag('Dealers', 'Gestión de concesionarios')
    .addTag('Clientes', 'Gestión de clientes')
    .addTag('Vehículos', 'Gestión de vehículos')
    .addTag('Aseguradoras', 'Gestión de compañías de seguros')
    .addTag('Financieras', 'Gestión de compañías financieras')
    .addTag('Cotizaciones de Seguro', 'Gestión de cotizaciones')
    .addTag('Aplicaciones de Financiamiento', 'Gestión de solicitudes de financiamiento')
    .addTag('Tasadores', 'Gestión de tasadores')
    .addTag('Proveedores GPS', 'Gestión de proveedores de GPS')
    .addTag('Tasaciones', 'Gestión de tasaciones de vehículos')
    .addTag('Comisiones', 'Configuración y cálculo de comisiones')
    .addTag('Ventas', 'Registro y gestión de ventas')
    .addTag('Órdenes GPS', 'Gestión de instalaciones GPS')
    .addTag('Documentos', 'Gestión de documentos del sistema')
    .addTag('Actividades de Vehículos (IA)', 'Tracking e insights de IA')
    .addTag('Notificaciones', 'Sistema de notificaciones')
    .addTag('WhatsApp', 'Mensajería WhatsApp')
    .build();
  
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);
  
  const port = process.env.PORT || 3000;
  await app.listen(port);
  
  logger.log(`🚀 Aplicación corriendo en: http://localhost:${port}`);
  logger.log(`📚 Documentación Swagger en: http://localhost:${port}/api`);
  logger.log(`🌍 Entorno: ${process.env.NODE_ENV || 'development'}`);
}
bootstrap();
