import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { FinanceApplication } from './finance-application.entity';

@Entity('references')
export class Reference extends BaseEntity {
  @Column({ type: 'uuid', name: 'application_id' })
  applicationId: string;

  @ManyToOne(() => FinanceApplication)
  @JoinColumn({ name: 'application_id' })
  application: FinanceApplication;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 20 })
  phone: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  relationship: string;

  @Column({ type: 'boolean', default: false, name: 'is_work_reference' })
  isWorkReference: boolean;
}
