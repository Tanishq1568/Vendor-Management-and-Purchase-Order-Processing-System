import { Router } from 'express';
import {
  getAdminOverview,
  getRoles,
  getSettings,
  saveRolePermissions,
  saveSettings,
} from '../controllers/adminController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = Router();

router.use(protect, authorize('admin'));

router.get('/overview', getAdminOverview);
router.get('/roles', getRoles);
router.put('/roles/:role', saveRolePermissions);
router.get('/settings', getSettings);
router.put('/settings', saveSettings);

export default router;
