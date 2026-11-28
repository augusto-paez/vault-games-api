import {
  addToWatchlist,
  createProfile,
  deleteProfile,
  getProfileById,
  getProfilesByUser,
  removeFromWatchlist,
  updateProfile,
} from '../services/profile.service.js';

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
    const profiles = await getProfilesByUser(req.user.id);
    return res.status(200).json(profiles);
  } catch (error) {
    return handleControllerError(res, error);
  }
};

export const getById = async (req, res) => {
  try {
    const profile = await getProfileById(req.params.id, req.user.id);
    return res.status(200).json(profile);
  } catch (error) {
    return handleControllerError(res, error);
  }
};

export const create = async (req, res) => {
  try {
    const profile = await createProfile(req.user.id, req.body);
    return res.status(201).json(profile);
  } catch (error) {
    return handleControllerError(res, error);
  }
};

export const update = async (req, res) => {
  try {
    const profile = await updateProfile(req.params.id, req.user.id, req.body);
    return res.status(200).json(profile);
  } catch (error) {
    return handleControllerError(res, error);
  }
};

export const remove = async (req, res) => {
  try {
    const result = await deleteProfile(req.params.id, req.user.id);
    return res.status(200).json(result);
  } catch (error) {
    return handleControllerError(res, error);
  }
};

export const addGameToWatchlist = async (req, res) => {
  try {
    const profile = await addToWatchlist(req.params.id, req.user.id, req.body?.gameId);
    return res.status(200).json(profile);
  } catch (error) {
    return handleControllerError(res, error);
  }
};

export const removeGameFromWatchlist = async (req, res) => {
  try {
    const profile = await removeFromWatchlist(req.params.id, req.user.id, req.params.gameId);
    return res.status(200).json(profile);
  } catch (error) {
    return handleControllerError(res, error);
  }
};
