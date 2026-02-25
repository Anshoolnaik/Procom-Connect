import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('professional_categories')
export class ProfessionalCategory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  name: string; // e.g., "Lawyer", "Chartered Accountant", "Tax Consultant"

  @Column({ unique: true })
  slug: string; // e.g., "lawyer", "chartered-accountant", "tax-consultant"

  @Column({ nullable: true })
  description: string;

  @Column({ nullable: true })
  registration_label: string; // e.g., "Bar Council Registration", "CA Registration Number"

  @Column({ default: true })
  is_active: boolean;

  @Column({ nullable: true })
  icon: string; // Optional icon/image for the category

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
