import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AppraisersService } from './appraisers.service';
import { CreateAppraiserDto } from './dto/create-appraiser.dto';
import { UpdateAppraiserDto } from './dto/update-appraiser.dto';
import { RegisterAppraiserDto } from './dto/register-appraiser.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../../common/enums';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Public } from '../auth/decorators/public.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@ApiTags('Tasadores')
@ApiBearerAuth()
@Controller('appraisers')
@UseGuards(RolesGuard)
export class AppraisersController {
  constructor(private readonly appraisersService: AppraisersService) {}

  @Post('register')
  @Public()
  @ApiOperation({ summary: 'Registrar nuevo tasador' })
  register(@Body() registerDto: RegisterAppraiserDto) {
    return this.appraisersService.register(registerDto);
  }

  @Post()
  @Roles(UserRole.ADMIN, UserRole.FINANCIERA)
  @ApiOperation({ summary: 'Crear tasador (admin o financiera)' })
  create(@Body() createDto: CreateAppraiserDto) {
    return this.appraisersService.create(createDto);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.FINANCIERA)
  @ApiOperation({ summary: 'Obtener todos los tasadores' })
  @ApiQuery({ name: 'financeCompanyId', required: false })
  findAll(@Query('financeCompanyId') financeCompanyId?: string) {
    return this.appraisersService.findAll({ financeCompanyId });
  }

  @Get('me')
  @Roles(UserRole.TASADOR)
  @ApiOperation({ summary: 'Obtener información del tasador actual' })
  async getMe(@CurrentUser() user: User) {
    return this.appraisersService.findByUserId(user.id);
  }

  @Get('by-finance-company/:financeCompanyId')
  @Roles(UserRole.ADMIN, UserRole.FINANCIERA)
  @ApiOperation({ summary: 'Obtener tasadores por financiera' })
  findByFinanceCompany(@Param('financeCompanyId') financeCompanyId: string) {
    return this.appraisersService.findByFinanceCompany(financeCompanyId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener tasador por ID' })
  findOne(@Param('id') id: string) {
    return this.appraisersService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.FINANCIERA, UserRole.TASADOR)
  @ApiOperation({ summary: 'Actualizar tasador' })
  update(@Param('id') id: string, @Body() updateDto: UpdateAppraiserDto) {
    return this.appraisersService.update(id, updateDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Eliminar tasador' })
  remove(@Param('id') id: string) {
    return this.appraisersService.remove(id);
  }
}
