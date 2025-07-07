import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { GpsProvidersService } from './gps-providers.service';
import { CreateGpsProviderDto } from './dto/create-gps-provider.dto';
import { UpdateGpsProviderDto } from './dto/update-gps-provider.dto';
import { RegisterGpsProviderDto } from './dto/register-gps-provider.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../../common/enums';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Public } from '../auth/decorators/public.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@ApiTags('Proveedores GPS')
@ApiBearerAuth()
@Controller('gps-providers')
@UseGuards(RolesGuard)
export class GpsProvidersController {
  constructor(private readonly gpsProvidersService: GpsProvidersService) {}

  @Post('register')
  @Public()
  @ApiOperation({ summary: 'Registrar nuevo proveedor GPS' })
  register(@Body() registerDto: RegisterGpsProviderDto) {
    return this.gpsProvidersService.register(registerDto);
  }

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Crear proveedor GPS (solo admin)' })
  create(@Body() createDto: CreateGpsProviderDto) {
    return this.gpsProvidersService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los proveedores GPS' })
  findAll() {
    return this.gpsProvidersService.findAll();
  }

  @Get('me')
  @Roles(UserRole.GPS)
  @ApiOperation({ summary: 'Obtener información del proveedor GPS actual' })
  async getMe(@CurrentUser() user: User) {
    return this.gpsProvidersService.findByUserId(user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener proveedor GPS por ID' })
  findOne(@Param('id') id: string) {
    return this.gpsProvidersService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.GPS)
  @ApiOperation({ summary: 'Actualizar proveedor GPS' })
  update(@Param('id') id: string, @Body() updateDto: UpdateGpsProviderDto) {
    return this.gpsProvidersService.update(id, updateDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Eliminar proveedor GPS' })
  remove(@Param('id') id: string) {
    return this.gpsProvidersService.remove(id);
  }
}
