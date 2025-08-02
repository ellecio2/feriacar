import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../app.module';
import { UsersService } from '../../modules/users/users.service';
import { DealersService } from '../../modules/dealers/dealers.service';
import { ClientsService } from '../../modules/clients/clients.service';
import { VehiclesService } from '../../modules/vehicles/vehicles.service';
import { UserRole, VehicleStatus } from '../../common/enums';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  
  const usersService = app.get(UsersService);
  const dealersService = app.get(DealersService);
  const clientsService = app.get(ClientsService);
  const vehiclesService = app.get(VehiclesService);

  try {
    console.log('🌱 Iniciando seed de datos de prueba...');

    // Crear Dealer de prueba
    const dealerEmail = 'dealer.test@feriavehiculos.com';
    let dealer = await dealersService.register({
      email: dealerEmail,
      password: 'Test123!',
      firstName: 'Dealer',
      lastName: 'Prueba',
      phone: '809-555-0001',
      companyName: 'Auto Test S.A.',
      rnc: '123456789',
      address: 'Av. Principal #123, Santo Domingo',
      commissionRate: 5.0,
    }).catch(() => null);

    if (!dealer) {
      console.log('Dealer ya existe, obteniendo...');
      const user = await usersService.findByEmail(dealerEmail);
      if (user) {
        dealer = await dealersService.findByUserId(user.id);
      }
    } else {
      console.log('✅ Dealer creado:', dealer.companyName);
    }

    // Crear Cliente de prueba
    const clientEmail = 'cliente.test@feriavehiculos.com';
    let client = await clientsService.register({
      email: clientEmail,
      password: 'Test123!',
      firstName: 'Cliente',
      lastName: 'Prueba',
      phone: '809-555-0002',
      cedula: '00100200300',
      birthDate: '1990-01-01',
      address: 'Calle Test #456, Santo Domingo',
      workplace: 'Empresa Test',
      monthlyIncome: 50000,
    }).catch(() => null);

    if (!client) {
      console.log('Cliente ya existe');
    } else {
      console.log('✅ Cliente creado:', client.user?.email || 'Sin email');
    }

    // Crear vehículos de prueba
    if (dealer) {
      const vehicles = [
        {
          brand: 'Toyota',
          model: 'Corolla',
          year: 2023,
          mileage: 5000,
          condition: 'Excelente',
          price: 1800000,
        },
        {
          brand: 'Honda',
          model: 'Civic',
          year: 2022,
          mileage: 15000,
          condition: 'Muy Bueno',
          price: 1650000,
        },
        {
          brand: 'Nissan',
          model: 'Sentra',
          year: 2023,
          mileage: 8000,
          condition: 'Excelente',
          price: 1500000,
        },
        {
          brand: 'Hyundai',
          model: 'Elantra',
          year: 2021,
          mileage: 25000,
          condition: 'Bueno',
          price: 1400000,
        },
      ];

      for (const vehicleData of vehicles) {
        try {
          const dealerUser = await usersService.findOne(dealer.userId);
          const vehicle = await vehiclesService.create({
            dealerId: dealer.id,
            ...vehicleData,
            status: VehicleStatus.DISPONIBLE,
          }, dealerUser);
          console.log(`✅ Vehículo creado: ${vehicle.brand} ${vehicle.model}`);
        } catch (error) {
          console.log(`Vehículo ${vehicleData.brand} ${vehicleData.model} ya existe o error:`, error.message);
        }
      }
    }

    console.log('\n🎉 Seed completado exitosamente!');
    console.log('\n📋 Credenciales de prueba:');
    console.log('------------------------');
    console.log('Admin: admin@feriavehiculos.com / Admin123!');
    console.log('Dealer: dealer.test@feriavehiculos.com / Test123!');
    console.log('Cliente: cliente.test@feriavehiculos.com / Test123!');

  } catch (error) {
    console.error('❌ Error durante el seed:', error);
  } finally {
    await app.close();
  }
}

bootstrap();
