import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Vehicle } from '../../vehicles/entities/vehicle.entity';
import { InsuranceCompany } from '../../insurance-companies/entities/insurance-company.entity';

@Entity('insurance_quotes')
export class InsuranceQuote extends BaseEntity {
  @Column({ type: 'uuid', name: 'vehicle_id' })
  vehicleId: string;

  @ManyToOne(() => Vehicle)
  @JoinColumn({ name: 'vehicle_id' })
  vehicle: Vehicle;

  @Column({ type: 'uuid', name: 'insurance_company_id' })
  insuranceCompanyId: string;

  @ManyToOne(() => InsuranceCompany)
  @JoinColumn({ name: 'insurance_company_id' })
  insuranceCompany: InsuranceCompany;

  @Column({ type: 'varchar', length: 100, name: 'coverage_type' })
  coverageType: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, name: 'annual_premium' })
  annualPremium: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, name: 'monthly_premium' })
  monthlyPremium: number;

  @Column({ type: 'boolean', default: true, name: 'is_active' })
  isActive: boolean;
}
