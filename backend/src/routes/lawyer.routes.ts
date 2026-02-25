import express from 'express';
import {
  getAllLawyers,
  getLawyerById,
  getLawyersByLocation,
  getSpecializations,
} from '../controllers/lawyer.controller';

const router = express.Router();

router.get('/', getAllLawyers);
router.get('/specializations', getSpecializations);
router.get('/:id', getLawyerById);
router.get('/location/:city/:state', getLawyersByLocation);

export default router;
