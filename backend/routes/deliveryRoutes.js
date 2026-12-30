import { Router } from 'express';
import {
  getDeliveries,
  updateDelivery,
} from '../controllers/deliveryController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = Router();

router.use(protect, authorize('procurement', 'admin'));

router.get('/', getDeliveries);
router.put('/:purchaseOrderId', updateDelivery);

export default router;
