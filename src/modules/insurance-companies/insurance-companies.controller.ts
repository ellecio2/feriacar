import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { InsuranceCompaniesService } from './insurance-companies.service';
import { CreateInsuranceCompanyDto } from './dto/create-insurance-company.dto';
import { UpdateInsuranceCompanyDto } from './dto/update-insurance-company.dto';
import { RegisterInsuranceCompanyDto } from './dto/register-insurance-company.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../../common/enums';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Public } from '../auth/decorators/public.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@ApiTags('Aseguradoras')
@ApiBearerAuth()
@Controller('insurance-companies')
@UseGuards(RolesGuard)
export class InsuranceCompaniesController {
  constructor(private readonly insuranceCompaniesService: InsuranceCompaniesService) {}

  @Post('register')
  @Public()
  @ApiOperation({ summary: 'Registrar nueva aseguradora' })
  register(@Body() registerDto: RegisterInsuranceCompanyDto) {
    return this.insuranceCompaniesService.register(registerDto);
  }

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Crear aseguradora (solo admin)' })
  create(@Body() createDto: CreateInsuranceCompanyDto) {
    return this.insuranceCompaniesService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todas las aseguradoras' })
  findAll() {
    return this.insuranceCompaniesService.findAll();
  }

  @Get('me')
  @Roles(UserRole.ASEGURADORA)
  @ApiOperation({ summary: 'Obtener información de la aseguradora actual' })
  async getMe(@CurrentUser() user: User) {
    return this.insuranceCompaniesService.findByUserId(user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener aseguradora por ID' })
  findOne(@Param('id') id: string) {
    return this.insuranceCompaniesService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.ASEGURADORA)
  @ApiOperation({ summary: 'Actualizar aseguradora' })
  update(@Param('id') id: string, @Body() updateDto: UpdateInsuranceCompanyDto) {
    return this.insuranceCompaniesService.update(id, updateDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Eliminar aseguradora' })
  remove(@Param('id') id: string) {
    return this.insuranceCompaniesService.remove(id);
  }
}
