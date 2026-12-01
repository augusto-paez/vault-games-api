import { Router } from 'express';
import authMiddleware from '../middleware/auth.middleware.js';
import requireAdmin from '../middleware/role.middleware.js';
import { create, getAll, getById, remove, update } from '../controllers/game.controller.js';

const router = Router();

// Lectura pública — no requieren token
router.get('/', getAll);
router.get('/:id', getById);

// Escritura — requieren token válido y rol admin
router.post('/', authMiddleware, requireAdmin, create);
router.put('/:id', authMiddleware, requireAdmin, update);
router.delete('/:id', authMiddleware, requireAdmin, remove);

export default router;
