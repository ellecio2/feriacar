import { Entity, Column, OneToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';

@Entity('clients')
export class Client extends BaseEntity {
  @Column({ type: 'uuid', name: 'user_id', nullable: true, unique: true })
  userId?: string;

  @OneToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'user_id' })
  user?: User;

  @Column({ type: 'varchar', length: 20, unique: true })
  cedula: string;

  @Column({ type: 'date', nullable: true, name: 'birth_date' })
  birthDate?: Date;

  @Column({ type: 'text', nullable: true })
  address?: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  workplace?: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true, name: 'monthly_income' })
  monthlyIncome?: number;
}
