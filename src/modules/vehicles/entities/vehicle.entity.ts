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

  @Column({ type: 'varchar', length: 50, nullable: true })
  color: string;

  @Column({ type: 'varchar', length: 20, nullable: true, default: 'gasolina', name: 'fuel_type' })
  fuelType: string;

  @Column({ type: 'varchar', length: 20, nullable: true, default: 'manual' })
  transmission: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  engine: string;

  @Column({ type: 'int', nullable: true })
  doors: number;

  @Column({ type: 'int', nullable: true })
  seats: number;

  @Column({ type: 'int' })
  mileage: number;

  @Column({ type: 'varchar', length: 20, nullable: true })
  plate: string;

  @Column({ type: 'varchar', length: 50 })
  condition: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'boolean', nullable: true, default: false })
  accident: boolean;

  @Column({ type: 'text', nullable: true, name: 'accident_description' })
  accidentDescription: string;

  // Mantener compatibilidad hacia atrás
  @Column({ type: 'text', nullable: true, name: 'accident_history' })
  accidentHistory: string;

  @Column({ type: 'int', nullable: true, name: 'previous_owners' })
  previousOwners: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'original_price' })
  originalPrice: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'current_price', nullable: true })
  currentPrice: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true, name: 'min_acceptable_price' })
  minAcceptablePrice: number;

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

  // Getter para compatibilidad hacia atrás
  get price(): number {
    return this.currentPrice;
  }

  // Setter para compatibilidad hacia atrás
  set price(value: number) {
    this.currentPrice = value;
  }
}
