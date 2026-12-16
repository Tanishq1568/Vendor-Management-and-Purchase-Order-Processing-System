import { Router } from 'express';
import { createNewUser, getUsers } from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = Router();

router.use(protect, authorize('admin'));

router.get('/', getUsers);
router.post('/', createNewUser);

export default router;
