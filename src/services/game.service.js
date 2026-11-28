import mongoose from 'mongoose';
import Game from '../models/Game.model.js';

const createHttpError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const normalizeStringArray = (value, fieldName) => {
  if (!Array.isArray(value)) {
    throw createHttpError(400, `El campo ${fieldName} debe ser un arreglo`);
  }

  const cleaned = value.map((item) => String(item).trim()).filter(Boolean);
  if (cleaned.length === 0) {
    throw createHttpError(400, `El campo ${fieldName} debe tener al menos un elemento`);
  }

  return cleaned;
};

export const getGames = async ({
  page = 1,
  limit = 12,
  genre,
  platform,
  maxAge,
  search,
} = {}) => {
  const pageNumber = Math.max(1, Number.parseInt(page, 10) || 1);
  const limitNumber = Math.max(1, Number.parseInt(limit, 10) || 12);

  const filter = {};

  if (genre?.trim()) {
    filter.genero = genre.trim();
  }

  if (platform?.trim()) {
    filter.plataformas = platform.trim();
  }

  if (maxAge !== undefined && maxAge !== '') {
    const parsedMaxAge = Number(maxAge);
    if (Number.isNaN(parsedMaxAge) || parsedMaxAge < 0) {
      throw createHttpError(400, 'El parámetro maxAge debe ser un número válido');
    }
    filter.edadMinima = { $lte: parsedMaxAge };
  }

  if (search?.trim()) {
    const searchRegex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ titulo: searchRegex }, { descripcion: searchRegex }];
  }

  const skip = (pageNumber - 1) * limitNumber;

  const [games, total] = await Promise.all([
    Game.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNumber).lean(),
    Game.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(total / limitNumber);

  return {
    games,
    total,
    page: pageNumber,
    totalPages,
  };
};

export const getGameById = async (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw createHttpError(404, 'Juego no encontrado');
  }

  const game = await Game.findById(id).lean();
  if (!game) {
    throw createHttpError(404, 'Juego no encontrado');
  }

  return game;
};

export const createGame = async (payload = {}) => {
  const {
    titulo,
    descripcion,
    genero,
    plataformas,
    edadMinima = 0,
    portada,
    anioLanzamiento,
    desarrolladora,
  } = payload;

  if (!titulo?.trim() || !descripcion?.trim() || !portada?.trim() || !desarrolladora?.trim()) {
    throw createHttpError(
      400,
      'Faltan campos requeridos: titulo, descripcion, portada y desarrolladora'
    );
  }

  const parsedYear = Number(anioLanzamiento);
  if (anioLanzamiento === undefined || anioLanzamiento === '' || Number.isNaN(parsedYear)) {
    throw createHttpError(400, 'El año de lanzamiento debe ser un número válido');
  }

  const parsedMinAge = Number(edadMinima);
  if (Number.isNaN(parsedMinAge) || parsedMinAge < 0) {
    throw createHttpError(400, 'La edad mínima debe ser un número mayor o igual a 0');
  }

  const normalizedGenre = normalizeStringArray(genero, 'genero');
  const normalizedPlatforms = normalizeStringArray(plataformas, 'plataformas');

  const game = await Game.create({
    titulo: titulo.trim(),
    descripcion: descripcion.trim(),
    genero: normalizedGenre,
    plataformas: normalizedPlatforms,
    edadMinima: parsedMinAge,
    portada: portada.trim(),
    anioLanzamiento: parsedYear,
    desarrolladora: desarrolladora.trim(),
  });

  return game;
};

export const updateGame = async (id, payload = {}) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw createHttpError(404, 'Juego no encontrado');
  }

  const existingGame = await Game.findById(id);
  if (!existingGame) {
    throw createHttpError(404, 'Juego no encontrado');
  }

  const updates = {};

  if (payload.titulo !== undefined) {
    if (!payload.titulo?.trim()) {
      throw createHttpError(400, 'El título no puede estar vacío');
    }
    updates.titulo = payload.titulo.trim();
  }

  if (payload.descripcion !== undefined) {
    if (!payload.descripcion?.trim()) {
      throw createHttpError(400, 'La descripción no puede estar vacía');
    }
    updates.descripcion = payload.descripcion.trim();
  }

  if (payload.portada !== undefined) {
    if (!payload.portada?.trim()) {
      throw createHttpError(400, 'La portada no puede estar vacía');
    }
    updates.portada = payload.portada.trim();
  }

  if (payload.desarrolladora !== undefined) {
    if (!payload.desarrolladora?.trim()) {
      throw createHttpError(400, 'La desarrolladora no puede estar vacía');
    }
    updates.desarrolladora = payload.desarrolladora.trim();
  }

  if (payload.genero !== undefined) {
    updates.genero = normalizeStringArray(payload.genero, 'genero');
  }

  if (payload.plataformas !== undefined) {
    updates.plataformas = normalizeStringArray(payload.plataformas, 'plataformas');
  }

  if (payload.edadMinima !== undefined) {
    const parsedMinAge = Number(payload.edadMinima);
    if (Number.isNaN(parsedMinAge) || parsedMinAge < 0) {
      throw createHttpError(400, 'La edad mínima debe ser un número mayor o igual a 0');
    }
    updates.edadMinima = parsedMinAge;
  }

  if (payload.anioLanzamiento !== undefined) {
    const parsedYear = Number(payload.anioLanzamiento);
    if (payload.anioLanzamiento === '' || Number.isNaN(parsedYear)) {
      throw createHttpError(400, 'El año de lanzamiento debe ser un número válido');
    }
    updates.anioLanzamiento = parsedYear;
  }

  const updatedGame = await Game.findByIdAndUpdate(id, updates, {
    new: true,
    runValidators: true,
  }).lean();

  return updatedGame;
};

export const deleteGame = async (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw createHttpError(404, 'Juego no encontrado');
  }

  const deletedGame = await Game.findByIdAndDelete(id);
  if (!deletedGame) {
    throw createHttpError(404, 'Juego no encontrado');
  }

  return { message: 'Juego eliminado correctamente' };
};
