import { Entity, Column, ManyToOne, JoinColumn, OneToMany, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ApplicationStatus } from '../../../common/enums';
import { Client } from '../../clients/entities/client.entity';
import { Vehicle } from '../../vehicles/entities/vehicle.entity';
import { FinanceCompany } from '../../finance-companies/entities/finance-company.entity';

@Entity('finance_applications')
@Index(['clientId'])
@Index(['status'])
export class FinanceApplication extends BaseEntity {
  @Column({ type: 'uuid', name: 'client_id' })
  clientId: string;

  @ManyToOne(() => Client)
  @JoinColumn({ name: 'client_id' })
  client: Client;

  @Column({ type: 'uuid', name: 'vehicle_id' })
  vehicleId: string;

  @ManyToOne(() => Vehicle)
  @JoinColumn({ name: 'vehicle_id' })
  vehicle: Vehicle;

  @Column({ type: 'uuid', name: 'finance_company_id' })
  financeCompanyId: string;

  @ManyToOne(() => FinanceCompany)
  @JoinColumn({ name: 'finance_company_id' })
  financeCompany: FinanceCompany;

  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'requested_amount' })
  requestedAmount: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'down_payment' })
  downPayment: number;

  @Column({ type: 'int', name: 'finance_months' })
  financeMonths: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true, name: 'monthly_payment' })
  monthlyPayment: number;

  @Column({
    type: 'enum',
    enum: ApplicationStatus,
    default: ApplicationStatus.PENDIENTE,
  })
  status: ApplicationStatus;

  @Column({ type: 'text', nullable: true, name: 'rejection_reason' })
  rejectionReason: string;

  @Column({ type: 'jsonb', nullable: true })
  metadata: any;
}
