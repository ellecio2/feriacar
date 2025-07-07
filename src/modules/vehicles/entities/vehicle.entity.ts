import { Entity, Column, ManyToOne, JoinColumn, OneToMany, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { VehicleStatus } from '../../../common/enums';
import { Dealer } from '../../dealers/entities/dealer.entity';

@Entity('vehicles')
@Index(['dealerId'])
@Index(['status'])
export class Vehicle extends BaseEntity {
  @Column({ type: 'uuid', name: 'dealer_id' })
  dealerId: string;

  @ManyToOne(() => Dealer)
  @JoinColumn({ name: 'dealer_id' })
  dealer: Dealer;

  @Column({ type: 'varchar', length: 100 })
  brand: string;

  @Column({ type: 'varchar', length: 100 })
  model: string;

  @Column({ type: 'int' })
  year: number;

  @Column({ type: 'int' })
  mileage: number;

  @Column({ type: 'varchar', length: 50 })
  condition: string;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  price: number;

  @Column({
    type: 'enum',
    enum: VehicleStatus,
    default: VehicleStatus.DISPONIBLE,
  })
  status: VehicleStatus;

  @Column({ type: 'text', nullable: true, name: 'qr_code' })
  qrCode: string;

  @Column({ type: 'int', default: 0, name: 'views_count' })
  viewsCount: number;

  @Column({ type: 'int', default: 0, name: 'scans_count' })
  scansCount: number;
}
