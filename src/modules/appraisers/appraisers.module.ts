import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppraisersService } from './appraisers.service';
import { AppraisersController } from './appraisers.controller';
import { Appraiser } from './entities/appraiser.entity';
import { UsersModule } from '../users/users.module';
import { FinanceCompaniesModule } from '../finance-companies/finance-companies.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Appraiser]),
    forwardRef(() => UsersModule),
    FinanceCompaniesModule,
  ],
  controllers: [AppraisersController],
  providers: [AppraisersService],
  exports: [AppraisersService],
})
export class AppraisersModule {}
