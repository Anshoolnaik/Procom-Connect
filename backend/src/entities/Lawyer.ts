import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { User } from './User';
import { LegalService } from './LegalService';
import { ProfessionalCategory } from './ProfessionalCategory';

@Entity('lawyers')
export class Lawyer {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  user_id: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ nullable: true })
  profession_category_id: number | null;

  @ManyToOne(() => ProfessionalCategory, { nullable: true })
  @JoinColumn({ name: 'profession_category_id' })
  profession_category: ProfessionalCategory | null;

  @Column('text', { array: true })
  specialization: string[];

  @Column({ unique: true })
  professional_registration: string; // Previously bar_council_registration

  @Column()
  experience_years: number;

  @Column()
  city: string;

  @Column()
  state: string;

  @Column({ type: 'text', nullable: true })
  bio: string;

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 0.00 })
  rating: number;

  @Column({ nullable: true })
  profile_image: string;

  @CreateDateColumn()
  created_at: Date;

  @OneToMany(() => LegalService, service => service.lawyer)
  services: LegalService[];
}
