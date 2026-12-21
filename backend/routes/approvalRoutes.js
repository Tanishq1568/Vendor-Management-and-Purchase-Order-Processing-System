import { Router } from 'express';
import {
  getApprovalsList,
  getDashboardSummary,
  getSingleApproval,
  submitApprovalDecision,
} from '../controllers/approvalController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = Router();

router.use(protect, authorize('manager', 'admin'));

router.get('/summary', getDashboardSummary);
router.get('/', getApprovalsList);
router.get('/:requestId', getSingleApproval);
router.post('/:requestId/decide', submitApprovalDecision);

export default router;
