import { Controller, Get, Post, Body, Patch, Param, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { GpsOrdersService } from './gps-orders.service';
import { CreateGpsOrderDto } from './dto/create-gps-order.dto';
import { UpdateGpsOrderDto } from './dto/update-gps-order.dto';
import { ConfirmInstallationDto } from './dto/confirm-installation.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../../common/enums';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@ApiTags('Órdenes GPS')
@ApiBearerAuth()
@Controller('gps-orders')
@UseGuards(RolesGuard)
export class GpsOrdersController {
  constructor(private readonly gpsOrdersService: GpsOrdersService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.FINANCIERA)
  @ApiOperation({ summary: 'Crear orden de instalación GPS' })
  create(@Body() createDto: CreateGpsOrderDto, @CurrentUser() user: User) {
    return this.gpsOrdersService.create(createDto, user);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener órdenes GPS' })
  @ApiQuery({ name: 'gpsProviderId', required: false })
  @ApiQuery({ name: 'isInstalled', required: false, type: Boolean })
  @ApiQuery({ name: 'startDate', required: false, type: Date })
  @ApiQuery({ name: 'endDate', required: false, type: Date })
  findAll(
    @CurrentUser() user: User,
    @Query('gpsProviderId') gpsProviderId?: string,
    @Query('isInstalled') isInstalled?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.gpsOrdersService.findAll(user, {
      gpsProviderId,
      isInstalled: isInstalled === 'true' ? true : isInstalled === 'false' ? false : undefined,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
    });
  }

  @Get('pending')
  @Roles(UserRole.GPS, UserRole.ADMIN)
  @ApiOperation({ summary: 'Obtener órdenes pendientes de instalación' })
  getPendingOrders(@CurrentUser() user: User) {
    return this.gpsOrdersService.getPendingOrders(user);
  }

  @Get('sale/:saleId')
  @ApiOperation({ summary: 'Obtener orden por ID de venta' })
  findBySale(@Param('saleId') saleId: string) {
    return this.gpsOrdersService.findBySale(saleId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener orden por ID' })
  findOne(@Param('id') id: string) {
    return this.gpsOrdersService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.GPS)
  @ApiOperation({ summary: 'Actualizar orden' })
  update(
    @Param('id') id: string, 
    @Body() updateDto: UpdateGpsOrderDto, 
    @CurrentUser() user: User
  ) {
    return this.gpsOrdersService.update(id, updateDto, user);
  }

  @Post(':id/confirm-installation')
  @Roles(UserRole.GPS, UserRole.ADMIN)
  @ApiOperation({ summary: 'Confirmar instalación de GPS' })
  confirmInstallation(
    @Param('id') id: string,
    @Body() confirmDto: ConfirmInstallationDto,
    @CurrentUser() user: User,
  ) {
    return this.gpsOrdersService.confirmInstallation(id, confirmDto, user);
  }

  @Post(':id/schedule')
  @Roles(UserRole.GPS, UserRole.ADMIN)
  @ApiOperation({ summary: 'Programar fecha de instalación' })
  @ApiQuery({ name: 'installationDate', type: Date })
  scheduleInstallation(
    @Param('id') id: string,
    @Query('installationDate') installationDate: string,
    @CurrentUser() user: User,
  ) {
    return this.gpsOrdersService.scheduleInstallation(
      id, 
      new Date(installationDate), 
      user
    );
  }
}
