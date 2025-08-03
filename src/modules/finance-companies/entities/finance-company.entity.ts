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

  @Column({ type: 'varchar', length: 255, nullable: true, name: 'contact_person' })
  contactPerson?: string;

  @Column({ type: 'varchar', length: 100, nullable: true, name: 'booth_location' })
  boothLocation?: string;

  @Column({ type: 'decimal', precision: 5, scale: 2, name: 'base_interest_rate' })
  baseInterestRate: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true, default: 50000, name: 'min_finance_amount' })
  minFinanceAmount?: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true, default: 5000000, name: 'max_finance_amount' })
  maxFinanceAmount?: number;

  @Column({ type: 'int', nullable: true, default: 12, name: 'min_finance_months' })
  minFinanceMonths?: number;

  @Column({ type: 'int', nullable: true, default: 84, name: 'max_finance_months' })
  maxFinanceMonths?: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true, name: 'approval_rate' })
  approvalRate?: number;

  @Column({ type: 'int', nullable: true, name: 'avg_response_time_hours' })
  avgResponseTimeHours?: number;

  @Column({ type: 'boolean', default: true, name: 'is_active' })
  isActive: boolean;

  // Alias para compatibilidad hacia atrás
  get interestRate(): number {
    return this.baseInterestRate;
  }

  set interestRate(value: number) {
    this.baseInterestRate = value;
  }
}