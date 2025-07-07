import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { UsersService } from '../modules/users/users.service';
import { UserRole } from '../common/enums';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const usersService = app.get(UsersService);

  try {
    // Verificar si ya existe un admin
    const existingAdmin = await usersService.findByEmail('admin@feriavehiculos.com');
    
    if (existingAdmin) {
      console.log('El usuario administrador ya existe');
    } else {
      // Crear usuario administrador
      const admin = await usersService.create({
        email: 'admin@feriavehiculos.com',
        password: 'Admin123!',
        firstName: 'Administrador',
        lastName: 'Sistema',
        phone: '809-000-0000',
        role: UserRole.ADMIN,
        isActive: true,
      });

      console.log('Usuario administrador creado exitosamente:');
      console.log('Email:', admin.email);
      console.log('Password: Admin123!');
    }
  } catch (error) {
    console.error('Error al crear usuario administrador:', error);
  } finally {
    await app.close();
  }
}

bootstrap();
