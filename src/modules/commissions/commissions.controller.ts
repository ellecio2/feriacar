import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { CommissionsService } from './commissions.service';
import { CreateCommissionConfigDto } from './dto/create-commission-config.dto';
import { UpdateCommissionConfigDto } from './dto/update-commission-config.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole, SaleType } from '../../common/enums';
import { RolesGuard } from '../auth/guards/roles.guard';

@ApiTags('Comisiones')
@ApiBearerAuth()
@Controller('commissions')
@UseGuards(RolesGuard)
export class CommissionsController {
  constructor(private readonly commissionsService: CommissionsService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Crear configuración de comisión' })
  create(@Body() createDto: CreateCommissionConfigDto) {
    return this.commissionsService.create(createDto);
  }

  @Post('initialize-defaults')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Inicializar configuraciones por defecto' })
  async initializeDefaults() {
    await this.commissionsService.initializeDefaults();
    return { message: 'Configuraciones por defecto inicializadas' };
  }

  @Get()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Obtener todas las configuraciones' })
  @ApiQuery({ name: 'activeOnly', required: false, type: Boolean })
  findAll(@Query('activeOnly') activeOnly?: string) {
    return this.commissionsService.findAll(activeOnly === 'true');
  }

  @Get('calculate')
  @Roles(UserRole.ADMIN, UserRole.DEALER)
  @ApiOperation({ summary: 'Calcular comisión' })
  @ApiQuery({ name: 'saleType', enum: SaleType })
  @ApiQuery({ name: 'salePrice', type: Number })
  async calculate(
    @Query('saleType') saleType: SaleType,
    @Query('salePrice') salePrice: string,
  ) {
    const commission = await this.commissionsService.calculateCommission(
      saleType,
      Number(salePrice),
    );
    
    const config = await this.commissionsService.findBySaleType(saleType);
    
    return {
      saleType,
      salePrice: Number(salePrice),
      commissionPercentage: config?.commissionPercentage || 0,
      commissionAmount: commission,
    };
  }

  @Get('by-type/:saleType')
  @Roles(UserRole.ADMIN, UserRole.DEALER)
  @ApiOperation({ summary: 'Obtener configuración activa por tipo de venta' })
  findBySaleType(@Param('saleType') saleType: SaleType) {
    return this.commissionsService.findBySaleType(saleType);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Obtener configuración por ID' })
  findOne(@Param('id') id: string) {
    return this.commissionsService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Actualizar configuración' })
  update(@Param('id') id: string, @Body() updateDto: UpdateCommissionConfigDto) {
    return this.commissionsService.update(id, updateDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Eliminar configuración' })
  remove(@Param('id') id: string) {
    return this.commissionsService.remove(id);
  }
}
