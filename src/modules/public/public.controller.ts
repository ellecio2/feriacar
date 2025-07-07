import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam, ApiQuery } from '@nestjs/swagger';
import { PublicService } from './public.service';
import { Public } from '../auth/decorators/public.decorator';
import { VehicleMarketplaceDto } from './dto/vehicle-marketplace.dto';
import { CalculateFinancingDto } from './dto/calculate-financing.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@ApiTags('Público - Marketplace')
@Controller('public')
@Public() // Todos los endpoints son públicos
export class PublicController {
  constructor(private readonly publicService: PublicService) {}

  @Get('vehicles/:id/marketplace')
  @ApiOperation({ 
    summary: 'Obtener vista completa del vehículo para el marketplace',
    description: 'Retorna toda la información del vehículo incluyendo cotizaciones de seguro, opciones de financiamiento y analytics'
  })
  @ApiParam({ name: 'id', description: 'ID del vehículo' })
  async getVehicleMarketplace(
    @Param('id') id: string,
    @CurrentUser() user?: User,
  ): Promise<VehicleMarketplaceDto> {
    return this.publicService.getVehicleMarketplace(id, user?.id);
  }

  @Post('financing/calculate')
  @ApiOperation({ 
    summary: 'Calcular financiamiento',
    description: 'Calcula las cuotas mensuales y retorna comparación entre financieras'
  })
  async calculateFinancing(
    @Body() calculateDto: CalculateFinancingDto,
    @CurrentUser() user?: User,
  ) {
    return this.publicService.calculateFinancing(calculateDto);
  }

  @Get('financing/calculate/:vehicleId')
  @ApiOperation({ 
    summary: 'Obtener opciones de financiamiento para un vehículo',
    description: 'Retorna todas las opciones de financiamiento disponibles para un vehículo específico'
  })
  @ApiParam({ name: 'vehicleId', description: 'ID del vehículo' })
  @ApiQuery({ name: 'downPayment', required: false, description: 'Monto del inicial' })
  @ApiQuery({ name: 'months', required: false, description: 'Plazo en meses' })
  async getFinancingOptions(
    @Param('vehicleId') vehicleId: string,
    @Query('downPayment') downPayment?: string,
    @Query('months') months?: string,
  ) {
    const calculateDto: CalculateFinancingDto = {
      vehicleId,
      downPayment: downPayment ? Number(downPayment) : 0,
      months: months ? Number(months) : 60,
    };

    return this.publicService.calculateFinancing(calculateDto);
  }

  @Get('qr/:vehicleId')
  @ApiOperation({ 
    summary: 'Endpoint optimizado para escaneo de QR',
    description: 'Registra el escaneo y redirige a la vista del marketplace'
  })
  @ApiParam({ name: 'vehicleId', description: 'ID del vehículo desde el QR' })
  async handleQRScan(
    @Param('vehicleId') vehicleId: string,
  ) {
    // Este endpoint puede ser usado para tracking adicional de QR
    // y luego redirigir al frontend
    const marketplaceData = await this.publicService.getVehicleMarketplace(vehicleId);
    
    return {
      redirectUrl: `/marketplace/vehicle/${vehicleId}`,
      vehicle: marketplaceData.vehicle,
      dealer: marketplaceData.dealer,
    };
  }

  @Get('fair/status')
  @ApiOperation({ 
    summary: 'Obtener estado actual de la feria',
    description: 'Retorna si la feria está abierta y servicios disponibles'
  })
  async getFairStatus() {
    const now = new Date();
    const hour = now.getHours();
    const isOpen = hour >= 9 && hour < 20;
    
    return {
      isOpen,
      currentTime: now.toLocaleTimeString('es-DO'),
      openingHours: {
        open: '9:00 AM',
        close: '8:00 PM',
      },
      nextOpenTime: !isOpen ? (hour < 9 ? '9:00 AM hoy' : '9:00 AM mañana') : null,
      services: {
        dealers: { available: true, count: 25 },
        financing: { available: true, count: 8 },
        insurance: { available: true, count: 5 },
        gps: { available: true, count: 3 },
        testDrive: { available: isOpen },
      },
      announcements: [
        'Promoción especial: 0% inicial en vehículos seleccionados',
        'GPS gratis en financiamientos aprobados hoy',
      ],
    };
  }

  @Get('calculator/widget')
  @ApiOperation({ 
    summary: 'Widget de calculadora para embebir',
    description: 'Retorna configuración para widget de calculadora'
  })
  async getCalculatorWidget() {
    return {
      defaultSettings: {
        minDownPayment: 0,
        maxDownPayment: 50, // porcentaje
        defaultDownPayment: 20, // porcentaje
        availableTerms: [12, 24, 36, 48, 60, 72, 84],
        defaultTerm: 60,
        currency: 'DOP',
        locale: 'es-DO',
      },
      styles: {
        primaryColor: '#007bff',
        fontFamily: 'Arial, sans-serif',
        borderRadius: '8px',
      },
      features: {
        showAmortizationTable: true,
        showComparison: true,
        allowCustomRate: false,
        showInsuranceQuote: true,
      },
    };
  }
}
