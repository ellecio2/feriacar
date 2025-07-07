import { Entity, Column, OneToOne, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import { FinanceCompany } from '../../finance-companies/entities/finance-company.entity';

@Entity('appraisers')
export class Appraiser extends BaseEntity {
  @Column({ type: 'uuid', name: 'user_id', unique: true })
  userId: string;

  @OneToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'uuid', name: 'finance_company_id', nullable: true })
  financeCompanyId: string;

  @ManyToOne(() => FinanceCompany)
  @JoinColumn({ name: 'finance_company_id' })
  financeCompany: FinanceCompany;

  @Column({ type: 'varchar', length: 50, unique: true, nullable: true, name: 'license_number' })
  licenseNumber: string;
}
