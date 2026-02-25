import express from 'express';
import {
  createOrder,
  getOrderById,
  getMyOrders,
  updateOrderStatus,
} from '../controllers/order.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = express.Router();

router.post('/', createOrder);
router.get('/my/orders', authenticateToken, getMyOrders);
router.get('/:id', getOrderById);
router.patch('/:id/status', updateOrderStatus);

export default router;
