import express from 'express';
import {
  getPendingLawyers,
  getAllLawyers,
  approveLawyer,
  rejectLawyer,
  getDashboardStats,
} from '../controllers/admin.controller';
import { authenticateToken, isAdmin } from '../middleware/auth.middleware';

const router = express.Router();

// All routes require admin authentication
router.use(authenticateToken, isAdmin);

router.get('/stats', getDashboardStats);
router.get('/lawyers/pending', getPendingLawyers);
router.get('/lawyers', getAllLawyers);
router.patch('/lawyers/:id/approve', approveLawyer);
router.patch('/lawyers/:id/reject', rejectLawyer);

export default router;
