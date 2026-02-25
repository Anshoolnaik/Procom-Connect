import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppDataSource } from '../config/data-source';
import { User } from '../entities/User';
import { Lawyer } from '../entities/Lawyer';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Register Client
export const registerClient = async (req: Request, res: Response) => {
  try {
    const { name, email, password, phone, city, state } = req.body;

    const userRepo = AppDataSource.getRepository(User);

    // Check if user exists
    const existingUser = await userRepo.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = userRepo.create({
      name,
      email,
      password: hashedPassword,
      phone,
      city,
      state,
      role: 'client',
      account_status: 'approved', // Clients are auto-approved
    });

    await userRepo.save(user);

    // Generate token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'Registration successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Registration failed' });
  }
};

// Register Lawyer (or any professional)
export const registerLawyer = async (req: Request, res: Response) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      city,
      state,
      specialization,
      professional_registration,
      profession_category_id,
      experience_years,
      bio,
      profile_photo,
    } = req.body;

    const userRepo = AppDataSource.getRepository(User);
    const lawyerRepo = AppDataSource.getRepository(Lawyer);

    // Check if user exists
    const existingUser = await userRepo.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = userRepo.create({
      name,
      email,
      password: hashedPassword,
      phone,
      city,
      state,
      profile_photo,
      role: 'lawyer',
      account_status: 'pending', // Lawyers need admin approval
    });

    await userRepo.save(user);

    // Create professional profile
    const lawyer = lawyerRepo.create({
      user_id: user.id,
      profession_category_id: profession_category_id ? parseInt(profession_category_id) : null,
      specialization: Array.isArray(specialization) ? specialization : [specialization],
      professional_registration,
      experience_years: parseInt(experience_years),
      city,
      state,
      bio,
      profile_image: profile_photo,
      rating: 0,
    });

    await lawyerRepo.save(lawyer);

    res.status(201).json({
      message: 'Registration successful! Your account is pending approval.',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        account_status: user.account_status,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Registration failed' });
  }
};

// Login
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password, role } = req.body;

    const userRepo = AppDataSource.getRepository(User);

    // Find user
    const user = await userRepo.findOne({ where: { email, role } });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check account status for lawyers
    if (user.role === 'lawyer') {
      if (user.account_status === 'pending') {
        return res.status(403).json({
          error: 'Your account is under review. Please wait for admin approval.',
          status: 'pending',
        });
      }
      if (user.account_status === 'rejected') {
        return res.status(403).json({
          error: `Your account was rejected. Reason: ${user.rejection_reason || 'Not specified'}`,
          status: 'rejected',
        });
      }
    }

    // Generate token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        account_status: user.account_status,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Login failed' });
  }
};

// Admin Login
export const adminLogin = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const userRepo = AppDataSource.getRepository(User);

    // Find admin user
    const user = await userRepo.findOne({ where: { email, role: 'admin' } });
    if (!user) {
      return res.status(401).json({ error: 'Invalid admin credentials' });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid admin credentials' });
    }

    // Generate token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Admin login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Admin login failed' });
  }
};

// Get current user
export const getCurrentUser = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const userRepo = AppDataSource.getRepository(User);

    const user = await userRepo.findOne({ where: { id: userId } });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      city: user.city,
      state: user.state,
      profile_photo: user.profile_photo,
      role: user.role,
      account_status: user.account_status,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
};
