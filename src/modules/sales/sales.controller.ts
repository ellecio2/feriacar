import { Controller, Get, Post, Body, Patch, Param, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { SalesService } from './sales.service';
import { CreateSaleDto } from './dto/create-sale.dto';
import { UpdateSaleDto } from './dto/update-sale.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole, SaleType } from '../../common/enums';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@ApiTags('Ventas')
@ApiBearerAuth()
@Controller('sales')
@UseGuards(RolesGuard)
export class SalesController {
  constructor(private readonly salesService: SalesService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.DEALER)
  @ApiOperation({ summary: 'Registrar nueva venta' })
  create(@Body() createDto: CreateSaleDto, @CurrentUser() user: User) {
    return this.salesService.create(createDto, user);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener ventas' })
  @ApiQuery({ name: 'dealerId', required: false })
  @ApiQuery({ name: 'clientId', required: false })
  @ApiQuery({ name: 'saleType', enum: SaleType, required: false })
  @ApiQuery({ name: 'startDate', required: false, type: Date })
  @ApiQuery({ name: 'endDate', required: false, type: Date })
  findAll(
    @CurrentUser() user: User,
    @Query('dealerId') dealerId?: string,
    @Query('clientId') clientId?: string,
    @Query('saleType') saleType?: SaleType,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.salesService.findAll(user, {
      dealerId,
      clientId,
      saleType,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
    });
  }

  @Get('stats')
  @Roles(UserRole.ADMIN, UserRole.DEALER)
  @ApiOperation({ summary: 'Obtener estadísticas de ventas' })
  @ApiQuery({ name: 'dealerId', required: false })
  @ApiQuery({ name: 'startDate', required: false, type: Date })
  @ApiQuery({ name: 'endDate', required: false, type: Date })
  getStats(
    @Query('dealerId') dealerId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.salesService.getStats({
      dealerId,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener venta por ID' })
  findOne(@Param('id') id: string) {
    return this.salesService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Actualizar venta (solo admin)' })
  update(@Param('id') id: string, @Body() updateDto: UpdateSaleDto, @CurrentUser() user: User) {
    return this.salesService.update(id, updateDto, user);
  }

  @Post(':id/mark-delivered')
  @Roles(UserRole.ADMIN, UserRole.DEALER)
  @ApiOperation({ summary: 'Marcar venta como entregada' })
  markAsDelivered(@Param('id') id: string, @CurrentUser() user: User) {
    return this.salesService.markAsDelivered(id, user);
  }
}
