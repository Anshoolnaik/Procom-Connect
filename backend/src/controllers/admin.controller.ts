import { Request, Response } from 'express';
import { AppDataSource } from '../config/data-source';
import { User } from '../entities/User';
import { Lawyer } from '../entities/Lawyer';
import { Order } from '../entities/Order';
import { LegalService } from '../entities/LegalService';

// Get all pending lawyers
export const getPendingLawyers = async (req: Request, res: Response) => {
  try {
    const userRepo = AppDataSource.getRepository(User);
    const lawyerRepo = AppDataSource.getRepository(Lawyer);

    const pendingUsers = await userRepo.find({
      where: { role: 'lawyer', account_status: 'pending' },
      order: { created_at: 'DESC' },
    });

    const pendingLawyers = await Promise.all(
      pendingUsers.map(async (user) => {
        const lawyer = await lawyerRepo.findOne({
          where: { user_id: user.id },
          relations: ['profession_category']
        });
        return {
          ...user,
          lawyer_details: lawyer,
        };
      })
    );

    res.json(pendingLawyers);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch pending lawyers' });
  }
};

// Get all lawyers (approved, pending, rejected)
export const getAllLawyers = async (req: Request, res: Response) => {
  try {
    const userRepo = AppDataSource.getRepository(User);
    const lawyerRepo = AppDataSource.getRepository(Lawyer);

    const lawyerUsers = await userRepo.find({
      where: { role: 'lawyer' },
      order: { created_at: 'DESC' },
    });

    const lawyers = await Promise.all(
      lawyerUsers.map(async (user) => {
        const lawyer = await lawyerRepo.findOne({
          where: { user_id: user.id },
          relations: ['profession_category']
        });
        return {
          ...user,
          lawyer_details: lawyer,
        };
      })
    );

    res.json(lawyers);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch lawyers' });
  }
};

// Approve lawyer
export const approveLawyer = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userRepo = AppDataSource.getRepository(User);

    const user = await userRepo.findOne({ where: { id: parseInt(id) } });
    if (!user) {
      return res.status(404).json({ error: 'Lawyer not found' });
    }

    user.account_status = 'approved';
    user.rejection_reason = null;
    await userRepo.save(user);

    res.json({
      message: 'Lawyer approved successfully',
      user,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to approve lawyer' });
  }
};

// Reject lawyer
export const rejectLawyer = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const userRepo = AppDataSource.getRepository(User);

    const user = await userRepo.findOne({ where: { id: parseInt(id) } });
    if (!user) {
      return res.status(404).json({ error: 'Lawyer not found' });
    }

    user.account_status = 'rejected';
    user.rejection_reason = reason || 'Not specified';
    await userRepo.save(user);

    res.json({
      message: 'Lawyer rejected',
      user,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to reject lawyer' });
  }
};

// Get dashboard stats
export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    const userRepo = AppDataSource.getRepository(User);
    const lawyerRepo = AppDataSource.getRepository(Lawyer);
    const orderRepo = AppDataSource.getRepository(Order);
    const serviceRepo = AppDataSource.getRepository(LegalService);

    const [
      totalClients,
      totalLawyers,
      pendingLawyers,
      approvedLawyers,
      totalOrders,
      pendingOrders,
      completedOrders,
      totalServices,
    ] = await Promise.all([
      userRepo.count({ where: { role: 'client' } }),
      userRepo.count({ where: { role: 'lawyer' } }),
      userRepo.count({ where: { role: 'lawyer', account_status: 'pending' } }),
      userRepo.count({ where: { role: 'lawyer', account_status: 'approved' } }),
      orderRepo.count(),
      orderRepo.count({ where: { status: 'pending' } }),
      orderRepo.count({ where: { status: 'completed' } }),
      serviceRepo.count(),
    ]);

    // Calculate total revenue
    const orders = await orderRepo.find();
    const totalRevenue = orders.reduce((sum, order) => sum + parseFloat(order.total_amount.toString()), 0);

    res.json({
      totalClients,
      totalLawyers,
      pendingLawyers,
      approvedLawyers,
      totalOrders,
      pendingOrders,
      completedOrders,
      totalServices,
      totalRevenue,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
};
