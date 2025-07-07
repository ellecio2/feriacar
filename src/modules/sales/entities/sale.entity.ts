import { Entity, Column, ManyToOne, JoinColumn, OneToOne, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { SaleType } from '../../../common/enums';
import { Vehicle } from '../../vehicles/entities/vehicle.entity';
import { Client } from '../../clients/entities/client.entity';
import { Dealer } from '../../dealers/entities/dealer.entity';
import { FinanceApplication } from '../../finance-applications/entities/finance-application.entity';

@Entity('sales')
@Index(['createdAt'])
export class Sale extends BaseEntity {
  @Column({ type: 'uuid', name: 'vehicle_id', unique: true })
  vehicleId: string;

  @OneToOne(() => Vehicle)
  @JoinColumn({ name: 'vehicle_id' })
  vehicle: Vehicle;

  @Column({ type: 'uuid', name: 'client_id' })
  clientId: string;

  @ManyToOne(() => Client)
  @JoinColumn({ name: 'client_id' })
  client: Client;

  @Column({ type: 'uuid', name: 'dealer_id' })
  dealerId: string;

  @ManyToOne(() => Dealer)
  @JoinColumn({ name: 'dealer_id' })
  dealer: Dealer;

  @Column({
    type: 'enum',
    enum: SaleType,
    name: 'sale_type'
  })
  saleType: SaleType;

  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'sale_price' })
  salePrice: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true, name: 'commission_amount' })
  commissionAmount: number;

  @Column({ type: 'uuid', nullable: true, name: 'finance_application_id' })
  financeApplicationId: string;

  @ManyToOne(() => FinanceApplication)
  @JoinColumn({ name: 'finance_application_id' })
  financeApplication: FinanceApplication;
}
