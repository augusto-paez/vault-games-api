import { Router } from 'express';
import authMiddleware from '../middleware/auth.middleware.js';
import {
  addGameToWatchlist,
  create,
  getAll,
  getById,
  remove,
  removeGameFromWatchlist,
  update,
} from '../controllers/profile.controller.js';

const router = Router();

router.use(authMiddleware);

router.get('/', getAll);
router.get('/:id', getById);
router.post('/', create);
router.put('/:id', update);
router.delete('/:id', remove);

router.post('/:id/watchlist', addGameToWatchlist);
router.delete('/:id/watchlist/:gameId', removeGameFromWatchlist);

export default router;
