import { Router } from 'express';
import {
  addDepartment,
  getDepartments,
  removeDepartment,
} from '../controllers/departmentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = Router();

router.use(protect);

router.get('/', getDepartments);
router.post('/', authorize('admin'), addDepartment);
router.delete('/:id', authorize('admin'), removeDepartment);

export default router;
