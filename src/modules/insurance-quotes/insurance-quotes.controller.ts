import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { InsuranceQuotesService } from './insurance-quotes.service';
import { CreateInsuranceQuoteDto } from './dto/create-insurance-quote.dto';
import { UpdateInsuranceQuoteDto } from './dto/update-insurance-quote.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../../common/enums';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@ApiTags('Cotizaciones de Seguro')
@ApiBearerAuth()
@Controller('insurance-quotes')
@UseGuards(RolesGuard)
export class InsuranceQuotesController {
  constructor(private readonly insuranceQuotesService: InsuranceQuotesService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.ASEGURADORA)
  @ApiOperation({ summary: 'Crear nueva cotización' })
  create(@Body() createDto: CreateInsuranceQuoteDto, @CurrentUser() user: User) {
    return this.insuranceQuotesService.create(createDto, user);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todas las cotizaciones' })
  @ApiQuery({ name: 'vehicleId', required: false })
  @ApiQuery({ name: 'insuranceCompanyId', required: false })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean })
  findAll(
    @Query('vehicleId') vehicleId?: string,
    @Query('insuranceCompanyId') insuranceCompanyId?: string,
    @Query('isActive') isActive?: string,
  ) {
    return this.insuranceQuotesService.findAll({
      vehicleId,
      insuranceCompanyId,
      isActive: isActive === 'true' ? true : isActive === 'false' ? false : undefined,
    });
  }

  @Get('vehicle/:vehicleId')
  @ApiOperation({ summary: 'Obtener cotizaciones por vehículo' })
  @ApiQuery({ name: 'activeOnly', required: false, type: Boolean })
  findByVehicle(
    @Param('vehicleId') vehicleId: string,
    @Query('activeOnly') activeOnly?: string,
  ) {
    return this.insuranceQuotesService.findByVehicle(vehicleId, activeOnly === 'true');
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener cotización por ID' })
  findOne(@Param('id') id: string) {
    return this.insuranceQuotesService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.ASEGURADORA)
  @ApiOperation({ summary: 'Actualizar cotización' })
  update(@Param('id') id: string, @Body() updateDto: UpdateInsuranceQuoteDto, @CurrentUser() user: User) {
    return this.insuranceQuotesService.update(id, updateDto, user);
  }

  @Patch(':id/toggle-active')
  @Roles(UserRole.ADMIN, UserRole.ASEGURADORA)
  @ApiOperation({ summary: 'Activar/Desactivar cotización' })
  toggleActive(@Param('id') id: string, @CurrentUser() user: User) {
    return this.insuranceQuotesService.toggleActive(id, user);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN, UserRole.ASEGURADORA)
  @ApiOperation({ summary: 'Eliminar cotización' })
  remove(@Param('id') id: string, @CurrentUser() user: User) {
    return this.insuranceQuotesService.remove(id, user);
  }
}
