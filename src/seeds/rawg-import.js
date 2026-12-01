/**
 * Script de importación desde la API de RAWG (https://rawg.io/apidocs)
 *
 * Uso:
 *   node src/seeds/rawg-import.js
 *   node src/seeds/rawg-import.js --pages 5
 *   node src/seeds/rawg-import.js --pages 3 --page-size 40
 *
 * Opciones:
 *   --pages <n>      Cantidad de páginas a importar (default: 3, máx recomendado: 10)
 *   --page-size <n>  Juegos por página (default: 40, máx: 40 según RAWG)
 */

import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import Game from '../models/Game.model.js';

const RAWG_API_KEY = process.env.RAWG_API_KEY;
const RAWG_BASE_URL = 'https://api.rawg.io/api';

// --- Mapeo de géneros RAWG → géneros del modelo ---
const GENRE_MAP = {
  'role-playing-games-rpg': 'RPG',
  'rpg': 'RPG',
  'action': 'Acción',
  'adventure': 'Aventura',
  'strategy': 'Estrategia',
  'simulation': 'Simulación',
  'sports': 'Deportes',
  'horror': 'Terror',
  'platformer': 'Plataformas',
  'puzzle': 'Puzzle',
  'shooter': 'Shooter',
  'racing': 'Deportes',
  'fighting': 'Acción',
  'arcade': 'Acción',
  'casual': 'Simulación',
  'indie': null, // se ignora — no es un género del modelo
  'massively-multiplayer': null,
  'family': null,
  'board-games': 'Puzzle',
  'educational': null,
  'card': 'Puzzle',
};

// --- Mapeo de plataformas RAWG → plataformas del modelo ---
const PLATFORM_MAP = {
  'pc': 'PC',
  'playstation-4': 'PS4',
  'playstation-5': 'PS5',
  'xbox-one': 'Xbox One',
  'xbox-series-x': 'Xbox Series',
  'nintendo-switch': 'Nintendo Switch',
  'android': 'Mobile',
  'ios': 'Mobile',
  'macos': 'PC',
  'linux': 'PC',
};

// --- ESRB → edad mínima aproximada ---
const ESRB_AGE_MAP = {
  'everyone': 0,
  'everyone-10-plus': 10,
  'teen': 13,
  'mature': 18,
  'adults-only': 18,
  'rating-pending': 0,
};

const VALID_GENRES = ['RPG', 'Acción', 'Aventura', 'Estrategia', 'Simulación', 'Deportes', 'Terror', 'Plataformas', 'Puzzle', 'Shooter'];
const VALID_PLATFORMS = ['PC', 'PS4', 'PS5', 'Xbox One', 'Xbox Series', 'Nintendo Switch', 'Mobile'];

// --- Helpers ---

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const parseArgs = () => {
  const args = process.argv.slice(2);
  const result = { pages: 3, pageSize: 40 };

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--pages' && args[i + 1]) {
      result.pages = Math.min(10, Math.max(1, Number.parseInt(args[i + 1], 10) || 3));
    }
    if (args[i] === '--page-size' && args[i + 1]) {
      result.pageSize = Math.min(40, Math.max(1, Number.parseInt(args[i + 1], 10) || 40));
    }
  }

  return result;
};

const mapGenres = (rawgGenres = []) => {
  const mapped = rawgGenres
    .map((g) => GENRE_MAP[g.slug])
    .filter((g) => g !== null && g !== undefined);

  const unique = [...new Set(mapped)].filter((g) => VALID_GENRES.includes(g));
  return unique;
};

const mapPlatforms = (rawgPlatforms = []) => {
  const mapped = rawgPlatforms
    .map((p) => PLATFORM_MAP[p.platform?.slug])
    .filter(Boolean);

  const unique = [...new Set(mapped)].filter((p) => VALID_PLATFORMS.includes(p));
  return unique;
};

const mapEsrb = (esrb) => {
  if (!esrb?.slug) return 0;
  return ESRB_AGE_MAP[esrb.slug] ?? 0;
};

const extractYear = (released) => {
  if (!released) return null;
  const year = Number.parseInt(released.split('-')[0], 10);
  return Number.isNaN(year) ? null : year;
};

// Busca la desarrolladora del juego en un endpoint separado.
// Si falla no detiene la importación — devuelve un fallback.
const fetchDeveloper = async (gameId) => {
  try {
    const url = `${RAWG_BASE_URL}/games/${gameId}/development-team?key=${RAWG_API_KEY}&page_size=5`;
    const res = await fetch(url);
    if (!res.ok) return 'Desconocida';

    const data = await res.json();
    const devTeam = (data.results || []).find((p) => p.positions?.some((pos) => pos.slug === 'developer'));
    if (devTeam?.name) return devTeam.name;

    // Fallback: primer resultado
    return data.results?.[0]?.name || 'Desconocida';
  } catch {
    return 'Desconocida';
  }
};

const fetchGamesPage = async (page, pageSize) => {
  const url = `${RAWG_BASE_URL}/games?key=${RAWG_API_KEY}&page=${page}&page_size=${pageSize}&ordering=-rating&metacritic=60,100`;
  const res = await fetch(url);

  if (!res.ok) {
    throw new Error(`RAWG respondió ${res.status} en página ${page}`);
  }

  const data = await res.json();
  return data.results || [];
};

const mapGame = async (rawGame) => {
  const genres = mapGenres(rawGame.genres);
  const platforms = mapPlatforms(rawGame.platforms);
  const year = extractYear(rawGame.released);
  const edadMinima = mapEsrb(rawGame.esrb_rating);

  // Descartamos el juego si le falta información esencial para el modelo
  if (!rawGame.name?.trim()) return null;
  if (!rawGame.background_image) return null;
  if (genres.length === 0) return null;
  if (platforms.length === 0) return null;
  if (!year) return null;

  // Descripción: se obtiene del campo short_screenshots si no hay descripción en el listado.
  // El endpoint de listado no incluye descripcion, se usa el slug como placeholder
  // hasta que el caller la enriquezca. Obtenemos la descripcion del detalle del juego.
  let descripcion = rawGame.description_raw?.trim();
  if (!descripcion) {
    // Fetch del detalle para obtener descripcion
    try {
      const detailRes = await fetch(`${RAWG_BASE_URL}/games/${rawGame.id}?key=${RAWG_API_KEY}`);
      if (detailRes.ok) {
        const detail = await detailRes.json();
        descripcion = detail.description_raw?.trim() || '';
      }
    } catch {
      descripcion = '';
    }
  }

  if (!descripcion) {
    descripcion = `${rawGame.name} — Sin descripción disponible.`;
  }

  // Truncar descripcion a 1000 caracteres para mantener el modelo limpio
  if (descripcion.length > 1000) {
    descripcion = descripcion.slice(0, 997) + '...';
  }

  // Desarrolladora: intentar obtener de los developers del detalle
  let desarrolladora = 'Desconocida';
  try {
    const detailRes = await fetch(`${RAWG_BASE_URL}/games/${rawGame.id}?key=${RAWG_API_KEY}`);
    if (detailRes.ok) {
      const detail = await detailRes.json();
      if (detail.developers?.length > 0) {
        desarrolladora = detail.developers[0].name;
      } else if (detail.publishers?.length > 0) {
        desarrolladora = detail.publishers[0].name;
      }
    }
  } catch {
    // mantiene 'Desconocida'
  }

  return {
    titulo: rawGame.name.trim(),
    descripcion,
    genero: genres,
    plataformas: platforms,
    edadMinima,
    portada: rawGame.background_image,
    anioLanzamiento: year,
    desarrolladora,
  };
};

// --- Main ---

const run = async () => {
  if (!RAWG_API_KEY) {
    console.error('Error: RAWG_API_KEY no está definida en el archivo .env');
    process.exitCode = 1;
    return;
  }

  const { pages, pageSize } = parseArgs();

  console.log(`Iniciando importación desde RAWG: ${pages} página(s) × ${pageSize} juegos...`);

  await connectDB();

  let inserted = 0;
  let skipped = 0;
  let discarded = 0;

  for (let page = 1; page <= pages; page++) {
    console.log(`\nProcesando página ${page}/${pages}...`);

    let rawGames;
    try {
      rawGames = await fetchGamesPage(page, pageSize);
    } catch (err) {
      console.error(`  Error al obtener página ${page}: ${err.message}`);
      continue;
    }

    for (const rawGame of rawGames) {
      // Anti-duplicados por título (igual que el seed original)
      const existing = await Game.findOne({ titulo: rawGame.name.trim() }).lean();
      if (existing) {
        skipped += 1;
        process.stdout.write('.');
        continue;
      }

      let gameData;
      try {
        gameData = await mapGame(rawGame);
        // Pausa pequeña para no saturar la API (rate limit: 20k/mes)
        await sleep(300);
      } catch (err) {
        console.error(`\n  Error mapeando "${rawGame.name}": ${err.message}`);
        discarded += 1;
        continue;
      }

      if (!gameData) {
        discarded += 1;
        process.stdout.write('x');
        continue;
      }

      try {
        await Game.create(gameData);
        inserted += 1;
        process.stdout.write('+');
      } catch (err) {
        console.error(`\n  Error guardando "${rawGame.name}": ${err.message}`);
        discarded += 1;
      }
    }
  }

  const total = await Game.countDocuments();
  console.log(`\n\n--- Importación finalizada ---`);
  console.log(`  + Insertados: ${inserted}`);
  console.log(`  · Omitidos (ya existían): ${skipped}`);
  console.log(`  x Descartados (datos incompletos): ${discarded}`);
  console.log(`  Total en BD: ${total}`);

  await mongoose.connection.close();
};

run().catch((err) => {
  console.error(`Error fatal: ${err.message}`);
  process.exitCode = 1;
  mongoose.connection.close();
});
