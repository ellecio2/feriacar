import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { FinanceApplication } from './finance-application.entity';

@Entity('co_debtors')
export class CoDebtor extends BaseEntity {
  @Column({ type: 'uuid', name: 'application_id' })
  applicationId: string;

  @ManyToOne(() => FinanceApplication)
  @JoinColumn({ name: 'application_id' })
  application: FinanceApplication;

  @Column({ type: 'varchar', length: 100, name: 'first_name' })
  firstName: string;

  @Column({ type: 'varchar', length: 100, name: 'last_name' })
  lastName: string;

  @Column({ type: 'varchar', length: 20 })
  cedula: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  phone: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  relationship: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true, name: 'monthly_income' })
  monthlyIncome: number;
}
