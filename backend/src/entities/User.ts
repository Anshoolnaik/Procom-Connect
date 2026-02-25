import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToOne } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ nullable: true })
  city: string;

  @Column({ nullable: true })
  state: string;

  @Column({ nullable: true })
  profile_photo: string;

  @Column({
    type: 'varchar',
    length: 20,
  })
  role: 'client' | 'lawyer' | 'admin';

  @Column({
    type: 'varchar',
    length: 20,
    default: 'approved'
  })
  account_status: 'approved' | 'pending' | 'rejected';

  @Column({ type: 'text', nullable: true })
  rejection_reason: string | null;

  @CreateDateColumn()
  created_at: Date;
}
