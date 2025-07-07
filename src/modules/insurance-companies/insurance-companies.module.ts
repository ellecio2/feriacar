import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InsuranceCompaniesService } from './insurance-companies.service';
import { InsuranceCompaniesController } from './insurance-companies.controller';
import { InsuranceCompany } from './entities/insurance-company.entity';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([InsuranceCompany]),
    forwardRef(() => UsersModule),
  ],
  controllers: [InsuranceCompaniesController],
  providers: [InsuranceCompaniesService],
  exports: [InsuranceCompaniesService],
})
export class InsuranceCompaniesModule {}
