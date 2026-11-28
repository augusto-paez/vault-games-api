import {
  createGame,
  deleteGame,
  getGameById,
  getGames,
  updateGame,
} from '../services/game.service.js';

const handleControllerError = (res, error) => {
  if (error.statusCode) {
    return res.status(error.statusCode).json({ message: error.message });
  }

  const message =
    process.env.NODE_ENV === 'production' ? 'Error interno del servidor' : error.message;
  return res.status(500).json({ message });
};

export const getAll = async (req, res) => {
  try {
    const result = await getGames(req.query);
    return res.status(200).json(result);
  } catch (error) {
    return handleControllerError(res, error);
  }
};

export const getById = async (req, res) => {
  try {
    const game = await getGameById(req.params.id);
    return res.status(200).json(game);
  } catch (error) {
    return handleControllerError(res, error);
  }
};

export const create = async (req, res) => {
  try {
    const game = await createGame(req.body);
    return res.status(201).json(game);
  } catch (error) {
    return handleControllerError(res, error);
  }
};

export const update = async (req, res) => {
  try {
    const game = await updateGame(req.params.id, req.body);
    return res.status(200).json(game);
  } catch (error) {
    return handleControllerError(res, error);
  }
};

export const remove = async (req, res) => {
  try {
    const result = await deleteGame(req.params.id);
    return res.status(200).json(result);
  } catch (error) {
    return handleControllerError(res, error);
  }
};
