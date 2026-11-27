import mongoose from 'mongoose';
import Profile from '../models/Profile.model.js';
import Game from '../models/Game.model.js';

const VALID_PROFILE_TYPES = ['adulto', 'niño'];

const createHttpError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Centraliza la verificación de existencia y pertenencia para evitar fugas de acceso entre usuarios.
const findOwnedProfile = async (profileId, userId) => {
  if (!mongoose.Types.ObjectId.isValid(profileId)) {
    throw createHttpError(404, 'Perfil no encontrado');
  }

  const profile = await Profile.findById(profileId);
  if (!profile) {
    throw createHttpError(404, 'Perfil no encontrado');
  }

  if (profile.userId.toString() !== userId.toString()) {
    throw createHttpError(403, 'No tenés permiso para acceder a este perfil');
  }

  return profile;
};

export const getProfilesByUser = async (userId) => {
  return Profile.find({ userId }).sort({ createdAt: 1 }).lean();
};

export const getProfileById = async (profileId, userId) => {
  const profile = await findOwnedProfile(profileId, userId);
  await profile.populate('watchlist');
  return profile;
};

export const createProfile = async (userId, payload = {}) => {
  const { nombre, edad, tipo, avatar = '' } = payload;

  if (!nombre?.trim()) {
    throw createHttpError(400, 'El nombre del perfil es requerido');
  }

  const parsedAge = Number(edad);
  if (edad === undefined || edad === '' || Number.isNaN(parsedAge) || parsedAge < 1) {
    throw createHttpError(400, 'La edad debe ser un número mayor o igual a 1');
  }

  if (!VALID_PROFILE_TYPES.includes(tipo)) {
    throw createHttpError(400, "El tipo de perfil debe ser 'adulto' o 'niño'");
  }

  return Profile.create({
    userId,
    nombre: nombre.trim(),
    edad: parsedAge,
    tipo,
    avatar: avatar ? String(avatar).trim() : '',
  });
};

export const updateProfile = async (profileId, userId, payload = {}) => {
  await findOwnedProfile(profileId, userId);

  const updates = {};

  if (payload.nombre !== undefined) {
    if (!payload.nombre?.trim()) {
      throw createHttpError(400, 'El nombre del perfil no puede estar vacío');
    }
    updates.nombre = payload.nombre.trim();
  }

  if (payload.edad !== undefined) {
    const parsedAge = Number(payload.edad);
    if (payload.edad === '' || Number.isNaN(parsedAge) || parsedAge < 1) {
      throw createHttpError(400, 'La edad debe ser un número mayor o igual a 1');
    }
    updates.edad = parsedAge;
  }

  if (payload.tipo !== undefined) {
    if (!VALID_PROFILE_TYPES.includes(payload.tipo)) {
      throw createHttpError(400, "El tipo de perfil debe ser 'adulto' o 'niño'");
    }
    updates.tipo = payload.tipo;
  }

  if (payload.avatar !== undefined) {
    updates.avatar = String(payload.avatar).trim();
  }

  return Profile.findByIdAndUpdate(profileId, updates, {
    new: true,
    runValidators: true,
  }).lean();
};

export const deleteProfile = async (profileId, userId) => {
  await findOwnedProfile(profileId, userId);
  await Profile.findByIdAndDelete(profileId);
  return { message: 'Perfil eliminado correctamente' };
};

export const addToWatchlist = async (profileId, userId, gameId) => {
  const profile = await findOwnedProfile(profileId, userId);

  if (!gameId) {
    throw createHttpError(400, 'El gameId es requerido');
  }

  if (!mongoose.Types.ObjectId.isValid(gameId)) {
    throw createHttpError(404, 'Juego no encontrado');
  }

  const gameExists = await Game.exists({ _id: gameId });
  if (!gameExists) {
    throw createHttpError(404, 'Juego no encontrado');
  }

  const alreadyExists = profile.watchlist.some((id) => id.toString() === gameId.toString());
  if (alreadyExists) {
    throw createHttpError(400, 'El juego ya está en la watchlist');
  }

  profile.watchlist.push(gameId);
  await profile.save();
  return profile;
};

export const removeFromWatchlist = async (profileId, userId, gameId) => {
  const profile = await findOwnedProfile(profileId, userId);

  if (!mongoose.Types.ObjectId.isValid(gameId)) {
    throw createHttpError(404, 'El juego no está en la watchlist');
  }

  const gameIndex = profile.watchlist.findIndex((id) => id.toString() === gameId.toString());
  if (gameIndex === -1) {
    throw createHttpError(404, 'El juego no está en la watchlist');
  }

  profile.watchlist.splice(gameIndex, 1);
  await profile.save();
  return profile;
};
