import express from 'express';
import {
  registerClient,
  registerLawyer,
  login,
  adminLogin,
  getCurrentUser,
} from '../controllers/auth.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = express.Router();

router.post('/register/client', registerClient);
router.post('/register/lawyer', registerLawyer);
router.post('/login', login);
router.post('/admin/login', adminLogin);
router.get('/me', authenticateToken, getCurrentUser);

export default router;
