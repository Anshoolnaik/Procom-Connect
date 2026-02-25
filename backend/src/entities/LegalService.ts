import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Lawyer } from './Lawyer';

@Entity('legal_services')
export class LegalService {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  lawyer_id: number;

  @ManyToOne(() => Lawyer, lawyer => lawyer.services)
  @JoinColumn({ name: 'lawyer_id' })
  lawyer: Lawyer;

  @Column()
  title: string;

  @Column('text')
  description: string;

  @Column({ nullable: true })
  category: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column()
  city: string;

  @Column()
  state: string;

  @Column({ nullable: true })
  turnaround_time: string;

  @CreateDateColumn()
  created_at: Date;
}
