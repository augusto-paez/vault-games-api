import { Router } from 'express';
import authMiddleware from '../middleware/auth.middleware.js';
import requireAdmin from '../middleware/role.middleware.js';
import { create, getAll, getById, remove, update } from '../controllers/game.controller.js';

const router = Router();

router.use(authMiddleware);

router.get('/', getAll);
router.get('/:id', getById);
router.post('/', requireAdmin, create);
router.put('/:id', requireAdmin, update);
router.delete('/:id', requireAdmin, remove);

export default router;
