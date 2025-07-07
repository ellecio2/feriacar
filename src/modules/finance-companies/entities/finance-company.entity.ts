import { Entity, Column, OneToOne, JoinColumn, OneToMany } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';

@Entity('finance_companies')
export class FinanceCompany extends BaseEntity {
  @Column({ type: 'uuid', name: 'user_id', unique: true })
  userId: string;

  @OneToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'varchar', length: 255, name: 'company_name' })
  companyName: string;

  @Column({ type: 'varchar', length: 20, unique: true })
  rnc: string;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true, name: 'interest_rate' })
  interestRate: number;

  @Column({ type: 'int', default: 60, name: 'max_finance_months' })
  maxFinanceMonths: number;
}
