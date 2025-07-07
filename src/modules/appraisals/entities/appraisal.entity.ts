import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Vehicle } from '../../vehicles/entities/vehicle.entity';
import { Appraiser } from '../../appraisers/entities/appraiser.entity';
import { FinanceApplication } from '../../finance-applications/entities/finance-application.entity';

@Entity('appraisals')
export class Appraisal extends BaseEntity {
  @Column({ type: 'uuid', name: 'vehicle_id' })
  vehicleId: string;

  @ManyToOne(() => Vehicle)
  @JoinColumn({ name: 'vehicle_id' })
  vehicle: Vehicle;

  @Column({ type: 'uuid', name: 'appraiser_id' })
  appraiserId: string;

  @ManyToOne(() => Appraiser)
  @JoinColumn({ name: 'appraiser_id' })
  appraiser: Appraiser;

  @Column({ type: 'uuid', name: 'finance_application_id', nullable: true })
  financeApplicationId: string;

  @ManyToOne(() => FinanceApplication)
  @JoinColumn({ name: 'finance_application_id' })
  financeApplication: FinanceApplication;

  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'appraised_value' })
  appraisedValue: number;

  @Column({ type: 'text', nullable: true })
  notes: string;
}
