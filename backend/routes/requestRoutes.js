import { Router } from 'express';
import {
  addRequest,
  cancelMyRequest,
  getMyRequests,
  getMySummary,
  getRequestById,
} from '../controllers/requestController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.get('/my', getMyRequests);
router.get('/my/summary', getMySummary);
router.get('/:id', getRequestById);
router.post('/', addRequest);
router.patch('/:id/cancel', cancelMyRequest);

export default router;
