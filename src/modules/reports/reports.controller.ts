import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ReportsService } from './reports.service';
import { ReportFiltersDto } from './dto/report-filters.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../../common/enums';
import { RolesGuard } from '../auth/guards/roles.guard';

@ApiTags('Reportes y Dashboard')
@ApiBearerAuth()
@Controller('reports')
@UseGuards(RolesGuard)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('dashboard')
  @Roles(UserRole.ADMIN, UserRole.DEALER)
  @ApiOperation({ summary: 'Obtener estadísticas del dashboard' })
  getDashboardStats(@Query() filters: ReportFiltersDto) {
    return this.reportsService.getDashboardStats(filters);
  }

  @Get('sales')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Generar reporte de ventas' })
  generateSalesReport(@Query() filters: ReportFiltersDto) {
    return this.reportsService.generateSalesReport(filters);
  }

  @Get('conversion')
  @Roles(UserRole.ADMIN, UserRole.DEALER)
  @ApiOperation({ summary: 'Obtener reporte de conversión' })
  getConversionReport(@Query() filters: ReportFiltersDto) {
    return this.reportsService.getConversionReport(filters);
  }
}
