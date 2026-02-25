import 'reflect-metadata';
import { DataSource } from 'typeorm';
import dotenv from 'dotenv';
import { User } from '../entities/User';
import { Lawyer } from '../entities/Lawyer';
import { LegalService } from '../entities/LegalService';
import { Order } from '../entities/Order';
import { Review } from '../entities/Review';
import { Message } from '../entities/Message';
import { ProfessionalCategory } from '../entities/ProfessionalCategory';

dotenv.config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  synchronize: true, // Auto-create tables (disable in production)
  logging: false,
  entities: [User, Lawyer, LegalService, Order, Review, Message, ProfessionalCategory],
  migrations: [],
  subscribers: [],
});

// Initialize and seed database
export const initializeDatabase = async () => {
  try {
    await AppDataSource.initialize();
    console.log('✅ Database connected and tables created!');

    // Seed data
    await seedDatabase();
  } catch (error) {
    console.error('❌ Error during Data Source initialization:', error);
  }
};

// Seed database with sample data
const seedDatabase = async () => {
  const bcrypt = require('bcryptjs');
  const userRepo = AppDataSource.getRepository(User);
  const lawyerRepo = AppDataSource.getRepository(Lawyer);
  const serviceRepo = AppDataSource.getRepository(LegalService);
  const categoryRepo = AppDataSource.getRepository(ProfessionalCategory);

  // Check if data already exists
  const existingUsers = await userRepo.count();
  if (existingUsers > 0) {
    console.log('📊 Database already seeded');
    return;
  }

  console.log('🌱 Seeding database...');

  // Seed professional categories
  const categories = [
    {
      name: 'Lawyer',
      slug: 'lawyer',
      description: 'Legal advocates and attorneys',
      registration_label: 'Bar Council Registration Number',
      is_active: true,
    },
    {
      name: 'Chartered Accountant',
      slug: 'chartered-accountant',
      description: 'Financial and tax professionals',
      registration_label: 'CA Registration Number',
      is_active: true,
    },
    {
      name: 'Tax Consultant',
      slug: 'tax-consultant',
      description: 'Tax advisory and planning experts',
      registration_label: 'Professional Registration Number',
      is_active: true,
    },
    {
      name: 'Company Secretary',
      slug: 'company-secretary',
      description: 'Corporate governance and compliance experts',
      registration_label: 'CS Registration Number',
      is_active: true,
    },
  ];

  await categoryRepo.save(categories);
  console.log('✅ Professional categories seeded');

  const hashedPassword = await bcrypt.hash('password123', 10);

  // Create admin user
  const adminUser = userRepo.create({
    email: 'admin@legalease.com',
    password: hashedPassword,
    name: 'Admin User',
    phone: '+91-9999999999',
    role: 'admin',
    account_status: 'approved',
  });

  const clientUser = userRepo.create({
    email: 'client@example.com',
    password: hashedPassword,
    name: 'Suresh Reddy',
    phone: '+91-9876543213',
    city: 'Bangalore',
    state: 'Karnataka',
    role: 'client',
    account_status: 'approved',
  });

  await userRepo.save([adminUser, clientUser]);

  console.log('✅ Database seeded successfully!');
};
