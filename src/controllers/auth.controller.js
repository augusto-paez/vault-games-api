import { loginUser, registerUser } from '../services/auth.service.js';

const handleControllerError = (res, error) => {
  if (error.statusCode) {
    return res.status(error.statusCode).json({ message: error.message });
  }

  const message =
    process.env.NODE_ENV === 'production' ? 'Error interno del servidor' : error.message;
  return res.status(500).json({ message });
};

export const register = async (req, res) => {
  try {
    const result = await registerUser(req.body || {});
    return res.status(201).json(result);
  } catch (error) {
    return handleControllerError(res, error);
  }
};

export const login = async (req, res) => {
  try {
    const result = await loginUser(req.body || {});
    return res.status(200).json(result);
  } catch (error) {
    return handleControllerError(res, error);
  }
};
