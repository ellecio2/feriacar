import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { FinanceApplicationsService } from './finance-applications.service';
import { CreateFinanceApplicationDto } from './dto/create-finance-application.dto';
import { UpdateFinanceApplicationDto } from './dto/update-finance-application.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole, ApplicationStatus } from '../../common/enums';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@ApiTags('Aplicaciones de Financiamiento')
@ApiBearerAuth()
@Controller('finance-applications')
@UseGuards(RolesGuard)
export class FinanceApplicationsController {
  constructor(private readonly financeApplicationsService: FinanceApplicationsService) {}

  @Post()
  @ApiOperation({ summary: 'Crear nueva aplicación de financiamiento' })
  create(@Body() createDto: CreateFinanceApplicationDto, @CurrentUser() user: User) {
    return this.financeApplicationsService.create(createDto, user);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener aplicaciones de financiamiento' })
  @ApiQuery({ name: 'status', enum: ApplicationStatus, required: false })
  @ApiQuery({ name: 'financeCompanyId', required: false })
  findAll(
    @CurrentUser() user: User,
    @Query('status') status?: ApplicationStatus,
    @Query('financeCompanyId') financeCompanyId?: string,
  ) {
    return this.financeApplicationsService.findAll(user, { status, financeCompanyId });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener aplicación por ID' })
  findOne(@Param('id') id: string) {
    return this.financeApplicationsService.findOne(id);
  }

  @Get(':id/details')
  @ApiOperation({ summary: 'Obtener aplicación con todos los detalles' })
  findWithDetails(@Param('id') id: string) {
    return this.financeApplicationsService.findWithDetails(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.FINANCIERA)
  @ApiOperation({ summary: 'Actualizar aplicación' })
  update(@Param('id') id: string, @Body() updateDto: UpdateFinanceApplicationDto, @CurrentUser() user: User) {
    return this.financeApplicationsService.update(id, updateDto, user);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar aplicación' })
  remove(@Param('id') id: string, @CurrentUser() user: User) {
    return this.financeApplicationsService.remove(id, user);
  }
}
