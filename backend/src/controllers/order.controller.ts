import { Request, Response } from 'express';
import { AppDataSource } from '../config/data-source';
import { Order } from '../entities/Order';

export const createOrder = async (req: Request, res: Response) => {
  try {
    const { client_id, service_id, lawyer_id, total_amount } = req.body;
    const orderRepo = AppDataSource.getRepository(Order);

    const order = orderRepo.create({
      client_id,
      service_id,
      lawyer_id,
      total_amount,
      payment_status: 'paid',
      status: 'pending',
    });

    await orderRepo.save(order);

    res.status(201).json({
      message: 'Order created successfully',
      order,
      payment: {
        status: 'success',
        message: 'Payment processed (dummy)',
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create order' });
  }
};

export const getOrderById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const orderRepo = AppDataSource.getRepository(Order);

    const order = await orderRepo
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.service', 'service')
      .leftJoinAndSelect('order.lawyer', 'lawyer')
      .leftJoinAndSelect('lawyer.user', 'user')
      .where('order.id = :id', { id })
      .getOne();

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const formatted = {
      ...order,
      service_title: order.service?.title,
      lawyer_name: order.lawyer?.user?.name,
      lawyer_city: order.lawyer?.city,
    };

    res.json(formatted);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch order' });
  }
};

export const getMyOrders = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const orderRepo = AppDataSource.getRepository(Order);

    // First get the lawyer record for this user
    const { Lawyer } = await import('../entities/Lawyer');
    const lawyerRepo = AppDataSource.getRepository(Lawyer);
    const lawyer = await lawyerRepo.findOne({ where: { user_id: userId } });

    if (!lawyer) {
      return res.status(404).json({ error: 'Lawyer profile not found' });
    }

    // Get all orders for this lawyer
    const orders = await orderRepo
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.service', 'service')
      .leftJoinAndSelect('order.client', 'client')
      .where('order.lawyer_id = :lawyerId', { lawyerId: lawyer.id })
      .orderBy('order.created_at', 'DESC')
      .getMany();

    const formatted = orders.map(order => ({
      ...order,
      service_title: order.service?.title,
      client_name: order.client?.name,
      client_email: order.client?.email,
      client_phone: order.client?.phone,
    }));

    res.json(formatted);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
};

export const updateOrderStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const orderRepo = AppDataSource.getRepository(Order);

    const validStatuses = ['pending', 'in_progress', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const order = await orderRepo.findOne({ where: { id: parseInt(id) } });
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    order.status = status as any;
    await orderRepo.save(order);

    res.json({
      message: 'Order status updated',
      order,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update order status' });
  }
};
