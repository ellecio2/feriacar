import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { VehiclesService } from './vehicles.service';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';
import { AddImageDto } from './dto/add-image.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole, VehicleStatus } from '../../common/enums';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';
import { Public } from '../auth/decorators/public.decorator';

@ApiTags('Vehículos')
@ApiBearerAuth()
@Controller('vehicles')
@UseGuards(RolesGuard)
export class VehiclesController {
  constructor(private readonly vehiclesService: VehiclesService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.DEALER)
  @ApiOperation({ summary: 'Crear nuevo vehículo' })
  create(@Body() createVehicleDto: CreateVehicleDto, @CurrentUser() user: User) {
    return this.vehiclesService.create(createVehicleDto, user);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los vehículos' })
  findAll(@CurrentUser() user: User) {
    return this.vehiclesService.findAll(user);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener vehículo por ID' })
  findOne(@Param('id') id: string) {
    return this.vehiclesService.findOne(id);
  }

  @Get(':id/public')
  @Public()
  @ApiOperation({ summary: 'Obtener vehículo público (incrementa contador de escaneos)' })
  async findOnePublic(@Param('id') id: string) {
    await this.vehiclesService.incrementScanCount(id);
    return this.vehiclesService.findOne(id);
  }

  @Get('dealer/:dealerId')
  @ApiOperation({ summary: 'Obtener vehículos por dealer' })
  findByDealer(@Param('dealerId') dealerId: string) {
    return this.vehiclesService.findByDealer(dealerId);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.DEALER)
  @ApiOperation({ summary: 'Actualizar vehículo' })
  update(@Param('id') id: string, @Body() updateVehicleDto: UpdateVehicleDto, @CurrentUser() user: User) {
    return this.vehiclesService.update(id, updateVehicleDto, user);
  }

  @Patch(':id/status')
  @Roles(UserRole.ADMIN, UserRole.DEALER)
  @ApiOperation({ summary: 'Actualizar estado del vehículo' })
  updateStatus(@Param('id') id: string, @Body('status') status: VehicleStatus, @CurrentUser() user: User) {
    return this.vehiclesService.updateStatus(id, status, user);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN, UserRole.DEALER)
  @ApiOperation({ summary: 'Eliminar vehículo' })
  remove(@Param('id') id: string, @CurrentUser() user: User) {
    return this.vehiclesService.remove(id, user);
  }

  @Post(':id/images')
  @Roles(UserRole.ADMIN, UserRole.DEALER)
  @ApiOperation({ summary: 'Agregar imagen al vehículo' })
  addImage(@Param('id') id: string, @Body() addImageDto: AddImageDto, @CurrentUser() user: User) {
    return this.vehiclesService.addImage(id, addImageDto, user);
  }

  @Get(':id/images')
  @ApiOperation({ summary: 'Obtener imágenes del vehículo' })
  getImages(@Param('id') id: string) {
    return this.vehiclesService.getImages(id);
  }
}
