import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AppraisalsService } from './appraisals.service';
import { CreateAppraisalDto } from './dto/create-appraisal.dto';
import { UpdateAppraisalDto } from './dto/update-appraisal.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../../common/enums';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@ApiTags('Tasaciones')
@ApiBearerAuth()
@Controller('appraisals')
@UseGuards(RolesGuard)
export class AppraisalsController {
  constructor(private readonly appraisalsService: AppraisalsService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.TASADOR, UserRole.FINANCIERA)
  @ApiOperation({ summary: 'Crear nueva tasación' })
  create(@Body() createDto: CreateAppraisalDto, @CurrentUser() user: User) {
    return this.appraisalsService.create(createDto, user);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener tasaciones' })
  @ApiQuery({ name: 'vehicleId', required: false })
  @ApiQuery({ name: 'appraiserId', required: false })
  @ApiQuery({ name: 'financeApplicationId', required: false })
  findAll(
    @CurrentUser() user: User,
    @Query('vehicleId') vehicleId?: string,
    @Query('appraiserId') appraiserId?: string,
    @Query('financeApplicationId') financeApplicationId?: string,
  ) {
    return this.appraisalsService.findAll(user, {
      vehicleId,
      appraiserId,
      financeApplicationId,
    });
  }

  @Get('vehicle/:vehicleId')
  @ApiOperation({ summary: 'Obtener tasaciones por vehículo' })
  findByVehicle(@Param('vehicleId') vehicleId: string) {
    return this.appraisalsService.findByVehicle(vehicleId);
  }

  @Get('vehicle/:vehicleId/average')
  @ApiOperation({ summary: 'Obtener valor promedio de tasaciones de un vehículo' })
  async getAverageValue(@Param('vehicleId') vehicleId: string) {
    const average = await this.appraisalsService.getAverageValue(vehicleId);
    return { vehicleId, averageValue: average };
  }

  @Get('application/:applicationId')
  @ApiOperation({ summary: 'Obtener tasaciones por aplicación de financiamiento' })
  findByApplication(@Param('applicationId') applicationId: string) {
    return this.appraisalsService.findByApplication(applicationId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener tasación por ID' })
  findOne(@Param('id') id: string) {
    return this.appraisalsService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.TASADOR)
  @ApiOperation({ summary: 'Actualizar tasación' })
  update(@Param('id') id: string, @Body() updateDto: UpdateAppraisalDto, @CurrentUser() user: User) {
    return this.appraisalsService.update(id, updateDto, user);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN, UserRole.TASADOR)
  @ApiOperation({ summary: 'Eliminar tasación' })
  remove(@Param('id') id: string, @CurrentUser() user: User) {
    return this.appraisalsService.remove(id, user);
  }
}
