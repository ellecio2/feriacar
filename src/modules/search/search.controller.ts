import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { SearchService } from './search.service';
import { VehicleSearchDto } from './dto/vehicle-search.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../../common/enums';
import { RolesGuard } from '../auth/guards/roles.guard';

@ApiTags('Búsqueda')
@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get('vehicles')
  @Public()
  @ApiOperation({ summary: 'Buscar vehículos' })
  searchVehicles(
    @Query() searchDto: VehicleSearchDto,
    @CurrentUser() user?: User,
  ) {
    return this.searchService.searchVehicles(searchDto, user);
  }

  @Get('suggestions')
  @Public()
  @ApiOperation({ summary: 'Obtener sugerencias de búsqueda' })
  @ApiQuery({ name: 'q', required: true })
  getSearchSuggestions(@Query('q') query: string) {
    return this.searchService.getSearchSuggestions(query);
  }

  @Get('filter-options')
  @Public()
  @ApiOperation({ summary: 'Obtener opciones de filtros disponibles' })
  getFilterOptions() {
    return this.searchService.getFilterOptions();
  }

  @Get('users')
  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Buscar usuarios' })
  @ApiQuery({ name: 'q', required: false })
  @ApiQuery({ name: 'role', required: false })
  searchUsers(
    @Query('q') query?: string,
    @Query('role') role?: string,
  ) {
    return this.searchService.searchUsers(query, role);
  }
}
