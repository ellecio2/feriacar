import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { FinanceCompaniesService } from './finance-companies.service';
import { CreateFinanceCompanyDto } from './dto/create-finance-company.dto';
import { UpdateFinanceCompanyDto } from './dto/update-finance-company.dto';
import { RegisterFinanceCompanyDto } from './dto/register-finance-company.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../../common/enums';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Public } from '../auth/decorators/public.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@ApiTags('Financieras')
@ApiBearerAuth()
@Controller('finance-companies')
@UseGuards(RolesGuard)
export class FinanceCompaniesController {
  constructor(private readonly financeCompaniesService: FinanceCompaniesService) {}

  @Post('register')
  @Public()
  @ApiOperation({ summary: 'Registrar nueva financiera' })
  register(@Body() registerDto: RegisterFinanceCompanyDto) {
    return this.financeCompaniesService.register(registerDto);
  }

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Crear financiera (solo admin)' })
  create(@Body() createDto: CreateFinanceCompanyDto) {
    return this.financeCompaniesService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todas las financieras' })
  findAll() {
    return this.financeCompaniesService.findAll();
  }

  @Get('calculate-payment')
  @Public()
  @ApiOperation({ summary: 'Calcular cuota mensual' })
  @ApiQuery({ name: 'principal', type: Number, example: 1000000 })
  @ApiQuery({ name: 'interestRate', type: Number, example: 12.5 })
  @ApiQuery({ name: 'months', type: Number, example: 60 })
  calculatePayment(
    @Query('principal') principal: number,
    @Query('interestRate') interestRate: number,
    @Query('months') months: number,
  ) {
    const monthlyPayment = this.financeCompaniesService.calculateMonthlyPayment(
      Number(principal),
      Number(interestRate),
      Number(months),
    );
    
    return {
      principal: Number(principal),
      interestRate: Number(interestRate),
      months: Number(months),
      monthlyPayment,
      totalPayment: monthlyPayment * months,
      totalInterest: (monthlyPayment * months) - principal,
    };
  }

  @Get('me')
  @Roles(UserRole.FINANCIERA)
  @ApiOperation({ summary: 'Obtener información de la financiera actual' })
  async getMe(@CurrentUser() user: User) {
    return this.financeCompaniesService.findByUserId(user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener financiera por ID' })
  findOne(@Param('id') id: string) {
    return this.financeCompaniesService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.FINANCIERA)
  @ApiOperation({ summary: 'Actualizar financiera' })
  update(@Param('id') id: string, @Body() updateDto: UpdateFinanceCompanyDto) {
    return this.financeCompaniesService.update(id, updateDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Eliminar financiera' })
  remove(@Param('id') id: string) {
    return this.financeCompaniesService.remove(id);
  }
}
