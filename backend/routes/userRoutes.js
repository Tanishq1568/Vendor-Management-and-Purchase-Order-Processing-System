import { Router } from 'express';
import {
  createNewUser,
  getUsers,
  removeUser,
} from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = Router();

router.use(protect, authorize('admin'));

router.get('/', getUsers);
router.post('/', createNewUser);
router.delete('/:id', removeUser);

export default router;
