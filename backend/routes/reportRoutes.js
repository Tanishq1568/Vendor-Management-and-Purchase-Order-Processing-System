import { Router } from 'express';
import { getProcurementReports } from '../controllers/reportController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = Router();

router.use(protect, authorize('procurement', 'admin'));

router.get('/procurement', getProcurementReports);

export default router;
