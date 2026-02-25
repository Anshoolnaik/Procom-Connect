import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './User';
import { LegalService } from './LegalService';
import { Lawyer } from './Lawyer';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  client_id: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'client_id' })
  client: User;

  @Column()
  service_id: number;

  @ManyToOne(() => LegalService)
  @JoinColumn({ name: 'service_id' })
  service: LegalService;

  @Column()
  lawyer_id: number;

  @ManyToOne(() => Lawyer)
  @JoinColumn({ name: 'lawyer_id' })
  lawyer: Lawyer;

  @Column({ default: 'pending' })
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  total_amount: number;

  @Column({ default: 'pending' })
  payment_status: 'pending' | 'paid' | 'refunded';

  @Column('text', { array: true, nullable: true })
  documents: string[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
