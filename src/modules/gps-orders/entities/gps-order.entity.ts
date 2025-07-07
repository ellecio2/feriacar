import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Sale } from '../../sales/entities/sale.entity';
import { GpsProvider } from '../../gps-providers/entities/gps-provider.entity';

@Entity('gps_orders')
export class GpsOrder extends BaseEntity {
  @Column({ type: 'uuid', name: 'sale_id' })
  saleId: string;

  @ManyToOne(() => Sale)
  @JoinColumn({ name: 'sale_id' })
  sale: Sale;

  @Column({ type: 'uuid', name: 'gps_provider_id' })
  gpsProviderId: string;

  @ManyToOne(() => GpsProvider)
  @JoinColumn({ name: 'gps_provider_id' })
  gpsProvider: GpsProvider;

  @Column({ type: 'timestamp', nullable: true, name: 'installation_date' })
  installationDate: Date;

  @Column({ type: 'varchar', length: 100, nullable: true, name: 'device_serial' })
  deviceSerial: string;

  @Column({ type: 'boolean', default: false, name: 'is_installed' })
  isInstalled: boolean;
}
