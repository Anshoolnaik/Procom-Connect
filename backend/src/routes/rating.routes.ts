import express from 'express';
import {
  submitRating,
  getLawyerRatings,
  checkUserRating,
} from '../controllers/rating.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = express.Router();

// Submit a rating (requires authentication)
router.post('/', authenticateToken, submitRating);

// Get ratings for a lawyer (public)
router.get('/lawyer/:lawyer_id', getLawyerRatings);

// Check if user has rated a lawyer (requires authentication)
router.get('/check/:lawyer_id', authenticateToken, checkUserRating);

export default router;
