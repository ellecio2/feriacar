import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DealersService } from './dealers.service';
import { CreateDealerDto } from './dto/create-dealer.dto';
import { UpdateDealerDto } from './dto/update-dealer.dto';
import { RegisterDealerDto } from './dto/register-dealer.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../../common/enums';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Public } from '../auth/decorators/public.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@ApiTags('Dealers')
@ApiBearerAuth()
@Controller('dealers')
@UseGuards(RolesGuard)
export class DealersController {
  constructor(private readonly dealersService: DealersService) {}

  @Post('register')
  @Public()
  @ApiOperation({ summary: 'Registrar nuevo dealer' })
  register(@Body() registerDealerDto: RegisterDealerDto) {
    return this.dealersService.register(registerDealerDto);
  }

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Crear dealer (solo admin)' })
  create(@Body() createDealerDto: CreateDealerDto) {
    return this.dealersService.create(createDealerDto);
  }

  @Get()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Obtener todos los dealers' })
  findAll() {
    return this.dealersService.findAll();
  }

  @Get('me')
  @Roles(UserRole.DEALER)
  @ApiOperation({ summary: 'Obtener información del dealer actual' })
  async getMe(@CurrentUser() user: User) {
    return this.dealersService.findByUserId(user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener dealer por ID' })
  findOne(@Param('id') id: string) {
    return this.dealersService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.DEALER)
  @ApiOperation({ summary: 'Actualizar dealer' })
  update(@Param('id') id: string, @Body() updateDealerDto: UpdateDealerDto) {
    return this.dealersService.update(id, updateDealerDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Eliminar dealer' })
  remove(@Param('id') id: string) {
    return this.dealersService.remove(id);
  }
}
