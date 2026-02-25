import express from 'express';
import { categoryController } from '../controllers/category.controller';
import { authenticateToken, isAdmin } from '../middleware/auth.middleware';

const router = express.Router();

// Public route - get active categories
router.get('/', categoryController.getAllCategories);

// Admin routes
router.get('/admin/all', authenticateToken, isAdmin, categoryController.getAllCategoriesAdmin);
router.post('/', authenticateToken, isAdmin, categoryController.createCategory);
router.put('/:id', authenticateToken, isAdmin, categoryController.updateCategory);
router.delete('/:id', authenticateToken, isAdmin, categoryController.deleteCategory);

export default router;
