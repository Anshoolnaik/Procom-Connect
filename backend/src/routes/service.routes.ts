import express from 'express';
import {
  getAllServices,
  getServiceById,
  getServicesByLocation,
  getServicesByCategory,
  getServiceCategories,
  createService,
  getMyServices,
  updateService,
  deleteService,
} from '../controllers/service.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = express.Router();

// Public routes
router.get('/', getAllServices);
router.get('/categories', getServiceCategories);
router.get('/location/:city/:state', getServicesByLocation);
router.get('/category/:category', getServicesByCategory);

// Protected routes
router.post('/', authenticateToken, createService);
router.get('/my/services', authenticateToken, getMyServices);
router.put('/:id', authenticateToken, updateService);
router.delete('/:id', authenticateToken, deleteService);

// Must be last (dynamic route)
router.get('/:id', getServiceById);

export default router;
