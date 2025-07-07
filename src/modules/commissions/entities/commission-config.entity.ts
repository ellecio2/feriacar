import { Entity, Column } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { SaleType } from '../../../common/enums';

@Entity('commission_config')
export class CommissionConfig extends BaseEntity {
  @Column({
    type: 'enum',
    enum: SaleType,
    name: 'sale_type'
  })
  saleType: SaleType;

  @Column({ type: 'decimal', precision: 5, scale: 2, name: 'commission_percentage' })
  commissionPercentage: number;

  @Column({ type: 'boolean', default: true, name: 'is_active' })
  isActive: boolean;
}
