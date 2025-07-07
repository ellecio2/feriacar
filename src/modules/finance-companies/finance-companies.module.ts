import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FinanceCompaniesService } from './finance-companies.service';
import { FinanceCompaniesController } from './finance-companies.controller';
import { FinanceCompany } from './entities/finance-company.entity';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([FinanceCompany]),
    forwardRef(() => UsersModule),
  ],
  controllers: [FinanceCompaniesController],
  providers: [FinanceCompaniesService],
  exports: [FinanceCompaniesService],
})
export class FinanceCompaniesModule {}
