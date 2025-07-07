import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Vehicle } from './vehicle.entity';

@Entity('vehicle_images')
export class VehicleImage extends BaseEntity {
  @Column({ type: 'uuid', name: 'vehicle_id' })
  vehicleId: string;

  @ManyToOne(() => Vehicle)
  @JoinColumn({ name: 'vehicle_id' })
  vehicle: Vehicle;

  @Column({ type: 'text', name: 'image_url' })
  imageUrl: string;

  @Column({ type: 'boolean', default: false, name: 'is_primary' })
  isPrimary: boolean;
}
