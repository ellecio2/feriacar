import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { VehicleActivitiesService } from './vehicle-activities.service';
import { CreateVehicleActivityDto } from './dto/create-vehicle-activity.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';
import { Public } from '../auth/decorators/public.decorator';

@ApiTags('Actividades de Vehículos (IA)')
@Controller('vehicle-activities')
export class VehicleActivitiesController {
  constructor(private readonly vehicleActivitiesService: VehicleActivitiesService) {}

  @Post()
  @Public()
  @ApiOperation({ summary: 'Registrar actividad de vehículo' })
  trackActivity(
    @Body() createDto: CreateVehicleActivityDto,
    @CurrentUser() user?: User,
  ) {
    return this.vehicleActivitiesService.trackActivity(createDto, user);
  }

  @Get('vehicle/:vehicleId')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtener actividades de un vehículo' })
  @ApiQuery({ name: 'activityType', required: false })
  @ApiQuery({ name: 'startDate', required: false, type: Date })
  @ApiQuery({ name: 'endDate', required: false, type: Date })
  @ApiQuery({ name: 'userId', required: false })
  getVehicleActivities(
    @Param('vehicleId') vehicleId: string,
    @Query('activityType') activityType?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('userId') userId?: string,
  ) {
    return this.vehicleActivitiesService.getVehicleActivities(vehicleId, {
      activityType,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      userId,
    });
  }

  @Get('vehicle/:vehicleId/stats')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtener estadísticas de actividad de un vehículo' })
  @ApiQuery({ name: 'days', required: false, type: Number, default: 30 })
  getActivityStats(
    @Param('vehicleId') vehicleId: string,
    @Query('days') days?: string,
  ) {
    return this.vehicleActivitiesService.getActivityStats(
      vehicleId, 
      days ? parseInt(days) : 30
    );
  }

  @Get('hot-vehicles')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtener vehículos con más actividad' })
  @ApiQuery({ name: 'limit', required: false, type: Number, default: 10 })
  getHotVehicles(@Query('limit') limit?: string) {
    return this.vehicleActivitiesService.getHotVehicles(
      limit ? parseInt(limit) : 10
    );
  }

  @Get('vehicle/:vehicleId/insights')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtener insights predictivos de un vehículo' })
  getPredictiveInsights(@Param('vehicleId') vehicleId: string) {
    return this.vehicleActivitiesService.getPredictiveInsights(vehicleId);
  }
}
