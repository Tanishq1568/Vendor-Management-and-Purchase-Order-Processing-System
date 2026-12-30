import { Router } from 'express';
import {
  addOrder,
  changeOrderStatus,
  getApprovedRequests,
  getOrderById,
  getOrders,
  getSummary,
} from '../controllers/purchaseOrderController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = Router();

router.use(protect, authorize('procurement', 'admin'));

router.get('/summary', getSummary);
router.get('/approved-requests', getApprovedRequests);
router.get('/', getOrders);
router.get('/:id', getOrderById);
router.post('/', addOrder);
router.patch('/:id/status', changeOrderStatus);

export default router;
