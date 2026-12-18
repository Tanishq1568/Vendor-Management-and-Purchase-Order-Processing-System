import { Router } from 'express';
import {
  addVendor,
  changeVendorStatus,
  getVendors,
  removeVendor,
} from '../controllers/vendorController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = Router();

router.use(protect);

router.get('/', getVendors);
router.post('/', authorize('admin', 'procurement'), addVendor);
router.patch('/:id/status', authorize('admin', 'procurement'), changeVendorStatus);
router.delete('/:id', authorize('admin'), removeVendor);

export default router;
