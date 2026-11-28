import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import Game from '../models/Game.model.js';

const SEED_GAMES = [
  {
    titulo: 'Fallout: New Vegas',
    descripcion: 'RPG postapocalíptico en el desierto de Mojave donde tus decisiones moldean el destino de las facciones.',
    genero: ['RPG', 'Acción', 'Shooter'],
    plataformas: ['PC', 'Xbox One', 'Xbox Series'],
    edadMinima: 18,
    portada: 'https://placehold.co/400x600/0a1f0a/39ff14?text=Fallout+New+Vegas',
    anioLanzamiento: 2010,
    desarrolladora: 'Obsidian Entertainment',
  },
  {
    titulo: 'Fallout 4',
    descripcion: 'Explora la Commonwealth tras emerger del Refugio 111, construye asentamientos y personaliza tu equipo.',
    genero: ['RPG', 'Acción', 'Shooter'],
    plataformas: ['PC', 'PS4', 'PS5', 'Xbox One', 'Xbox Series'],
    edadMinima: 18,
    portada: 'https://placehold.co/400x600/0a1f0a/39ff14?text=Fallout+4',
    anioLanzamiento: 2015,
    desarrolladora: 'Bethesda Game Studios',
  },
  {
    titulo: 'Fallout Shelter',
    descripcion: 'Administra tu propio refugio subterráneo, asigna tareas a los moradores y protégelos del yermo.',
    genero: ['Estrategia', 'Simulación'],
    plataformas: ['PC', 'PS4', 'Nintendo Switch', 'Mobile'],
    edadMinima: 12,
    portada: 'https://placehold.co/400x600/0a1f0a/39ff14?text=Fallout+Shelter',
    anioLanzamiento: 2015,
    desarrolladora: 'Bethesda Game Studios',
  },
  {
    titulo: 'The Witcher 3: Wild Hunt',
    descripcion: 'Acompaña a Geralt de Rivia en una épica aventura de fantasía oscura por los Reinos del Norte.',
    genero: ['RPG', 'Aventura', 'Acción'],
    plataformas: ['PC', 'PS4', 'PS5', 'Xbox One', 'Xbox Series', 'Nintendo Switch'],
    edadMinima: 18,
    portada: 'https://placehold.co/400x600/0a1f0a/39ff14?text=The+Witcher+3',
    anioLanzamiento: 2015,
    desarrolladora: 'CD Projekt Red',
  },
  {
    titulo: 'Minecraft',
    descripcion: 'Construye, explora y sobrevive en un mundo generado proceduralmente lleno de bloques y creatividad.',
    genero: ['Aventura', 'Simulación'],
    plataformas: ['PC', 'PS4', 'PS5', 'Xbox One', 'Xbox Series', 'Nintendo Switch', 'Mobile'],
    edadMinima: 7,
    portada: 'https://placehold.co/400x600/0a1f0a/39ff14?text=Minecraft',
    anioLanzamiento: 2011,
    desarrolladora: 'Mojang Studios',
  },
  {
    titulo: 'Super Mario Odyssey',
    descripcion: 'Viaja por distintos reinos junto a Cappy en una aventura de plataformas en 3D llena de secretos.',
    genero: ['Plataformas', 'Aventura'],
    plataformas: ['Nintendo Switch'],
    edadMinima: 3,
    portada: 'https://placehold.co/400x600/0a1f0a/39ff14?text=Mario+Odyssey',
    anioLanzamiento: 2017,
    desarrolladora: 'Nintendo',
  },
  {
    titulo: 'Portal 2',
    descripcion: 'Resuelve ingeniosos acertijos físicos usando la pistola de portales en los laboratorios de Aperture Science.',
    genero: ['Puzzle', 'Aventura'],
    plataformas: ['PC', 'Nintendo Switch'],
    edadMinima: 10,
    portada: 'https://placehold.co/400x600/0a1f0a/39ff14?text=Portal+2',
    anioLanzamiento: 2011,
    desarrolladora: 'Valve',
  },
  {
    titulo: 'Stardew Valley',
    descripcion: 'Hereda la vieja granja de tu abuelo, cultiva la tierra, cría animales y haz amistad con el pueblo.',
    genero: ['Simulación', 'RPG'],
    plataformas: ['PC', 'PS4', 'Xbox One', 'Nintendo Switch', 'Mobile'],
    edadMinima: 7,
    portada: 'https://placehold.co/400x600/0a1f0a/39ff14?text=Stardew+Valley',
    anioLanzamiento: 2016,
    desarrolladora: 'ConcernedApe',
  },
  {
    titulo: 'Hollow Knight',
    descripcion: 'Explora el reino subterráneo de Hallownest en un desafiante metroidvania de acción y plataformas.',
    genero: ['Plataformas', 'Acción', 'Aventura'],
    plataformas: ['PC', 'PS4', 'Xbox One', 'Nintendo Switch'],
    edadMinima: 10,
    portada: 'https://placehold.co/400x600/0a1f0a/39ff14?text=Hollow+Knight',
    anioLanzamiento: 2017,
    desarrolladora: 'Team Cherry',
  },
  {
    titulo: 'Rocket League',
    descripcion: 'Fútbol arcade de alta velocidad con autos propulsados por cohetes en partidas competitivas.',
    genero: ['Deportes', 'Acción'],
    plataformas: ['PC', 'PS4', 'PS5', 'Xbox One', 'Xbox Series', 'Nintendo Switch'],
    edadMinima: 3,
    portada: 'https://placehold.co/400x600/0a1f0a/39ff14?text=Rocket+League',
    anioLanzamiento: 2015,
    desarrolladora: 'Psyonix',
  },
  {
    titulo: 'Resident Evil 2',
    descripcion: 'Sobrevive al brote zombi en Raccoon City en este clásico del survival horror completamente reimaginado.',
    genero: ['Terror', 'Acción'],
    plataformas: ['PC', 'PS4', 'PS5', 'Xbox One', 'Xbox Series'],
    edadMinima: 18,
    portada: 'https://placehold.co/400x600/0a1f0a/39ff14?text=Resident+Evil+2',
    anioLanzamiento: 2019,
    desarrolladora: 'Capcom',
  },
  {
    titulo: 'DOOM Eternal',
    descripcion: 'Combate frenético en primera persona contra legiones demoníacas con movilidad y arsenal imparables.',
    genero: ['Shooter', 'Acción'],
    plataformas: ['PC', 'PS4', 'PS5', 'Xbox One', 'Xbox Series', 'Nintendo Switch'],
    edadMinima: 18,
    portada: 'https://placehold.co/400x600/0a1f0a/39ff14?text=DOOM+Eternal',
    anioLanzamiento: 2020,
    desarrolladora: 'id Software',
  },
  {
    titulo: 'Civilization VI',
    descripcion: 'Guía una civilización desde la Edad de Piedra hasta la Era de la Información por turnos estratégicos.',
    genero: ['Estrategia'],
    plataformas: ['PC', 'PS4', 'Xbox One', 'Nintendo Switch', 'Mobile'],
    edadMinima: 12,
    portada: 'https://placehold.co/400x600/0a1f0a/39ff14?text=Civilization+VI',
    anioLanzamiento: 2016,
    desarrolladora: 'Firaxis Games',
  },
  {
    titulo: 'Celeste',
    descripcion: 'Ayuda a Madeline a escalar la montaña Celeste superando niveles de plataformas precisos y emotivos.',
    genero: ['Plataformas', 'Aventura'],
    plataformas: ['PC', 'PS4', 'Xbox One', 'Nintendo Switch'],
    edadMinima: 7,
    portada: 'https://placehold.co/400x600/0a1f0a/39ff14?text=Celeste',
    anioLanzamiento: 2018,
    desarrolladora: 'Maddy Makes Games',
  },
  {
    titulo: 'EA Sports FC 24',
    descripcion: 'Simulador de fútbol con ligas licenciadas, modos carrera y torneos multijugador.',
    genero: ['Deportes', 'Simulación'],
    plataformas: ['PC', 'PS4', 'PS5', 'Xbox One', 'Xbox Series', 'Nintendo Switch'],
    edadMinima: 0,
    portada: 'https://placehold.co/400x600/0a1f0a/39ff14?text=EA+Sports+FC+24',
    anioLanzamiento: 2023,
    desarrolladora: 'EA Sports',
  },
  {
    titulo: 'Baldur\'s Gate 3',
    descripcion: 'RPG táctico basado en Dungeons & Dragons con libertad narrativa y combate por turnos.',
    genero: ['RPG', 'Estrategia', 'Aventura'],
    plataformas: ['PC', 'PS5', 'Xbox Series'],
    edadMinima: 18,
    portada: 'https://placehold.co/400x600/0a1f0a/39ff14?text=Baldurs+Gate+3',
    anioLanzamiento: 2023,
    desarrolladora: 'Larian Studios',
  },
  {
    titulo: 'Tetris Effect: Connected',
    descripcion: 'Reinvención audiovisual del clásico juego de puzzle con música reactiva y modos cooperativos.',
    genero: ['Puzzle'],
    plataformas: ['PC', 'PS4', 'PS5', 'Xbox One', 'Xbox Series', 'Nintendo Switch'],
    edadMinima: 0,
    portada: 'https://placehold.co/400x600/0a1f0a/39ff14?text=Tetris+Effect',
    anioLanzamiento: 2018,
    desarrolladora: 'Monstars',
  },
  {
    titulo: 'Hades',
    descripcion: 'Roguelike de acción mitológica donde intentas escapar del inframundo con bendiciones olímpicas.',
    genero: ['Acción', 'RPG'],
    plataformas: ['PC', 'PS4', 'PS5', 'Xbox One', 'Xbox Series', 'Nintendo Switch'],
    edadMinima: 12,
    portada: 'https://placehold.co/400x600/0a1f0a/39ff14?text=Hades',
    anioLanzamiento: 2020,
    desarrolladora: 'Supergiant Games',
  },
  {
    titulo: 'Alien: Isolation',
    descripcion: 'Escapa de una estación espacial acechado por un xenomorfo implacable en pura tensión.',
    genero: ['Terror', 'Aventura'],
    plataformas: ['PC', 'PS4', 'Xbox One', 'Nintendo Switch'],
    edadMinima: 18,
    portada: 'https://placehold.co/400x600/0a1f0a/39ff14?text=Alien+Isolation',
    anioLanzamiento: 2014,
    desarrolladora: 'Creative Assembly',
  },
  {
    titulo: 'Overcooked! All You Can Eat',
    descripcion: 'Coordina cocinas caóticas en equipo preparando platos contrarreloj en escenarios disparatados.',
    genero: ['Simulación', 'Puzzle'],
    plataformas: ['PC', 'PS4', 'PS5', 'Xbox One', 'Xbox Series', 'Nintendo Switch'],
    edadMinima: 3,
    portada: 'https://placehold.co/400x600/0a1f0a/39ff14?text=Overcooked',
    anioLanzamiento: 2020,
    desarrolladora: 'Ghost Town Games',
  },
  {
    titulo: 'XCOM 2',
    descripcion: 'Lidera la resistencia humana contra la ocupación alienígena en combates tácticos por escuadrones.',
    genero: ['Estrategia', 'Acción'],
    plataformas: ['PC', 'PS4', 'Xbox One', 'Nintendo Switch'],
    edadMinima: 16,
    portada: 'https://placehold.co/400x600/0a1f0a/39ff14?text=XCOM+2',
    anioLanzamiento: 2016,
    desarrolladora: 'Firaxis Games',
  },
  {
    titulo: 'The Legend of Zelda: Breath of the Wild',
    descripcion: 'Explora libremente el vasto mundo de Hyrule escalando montañas, resolviendo santuarios y descubriendo secretos.',
    genero: ['Aventura', 'RPG'],
    plataformas: ['Nintendo Switch'],
    edadMinima: 10,
    portada: 'https://placehold.co/400x600/0a1f0a/39ff14?text=Zelda+BOTW',
    anioLanzamiento: 2017,
    desarrolladora: 'Nintendo',
  },
];

const seedGames = async () => {
  try {
    await connectDB();

    let insertedCount = 0;
    for (const gameData of SEED_GAMES) {
      // Se evita duplicar juegos si el seed se ejecuta más de una vez.
      const existing = await Game.findOne({ titulo: gameData.titulo }).lean();
      if (!existing) {
        await Game.create(gameData);
        insertedCount += 1;
      }
    }

    const totalGames = await Game.countDocuments();
    console.log(`Seed finalizado: ${insertedCount} juegos nuevos insertados (${totalGames} en total).`);
  } catch (error) {
    console.error(`Error al ejecutar el seed de juegos: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedGames();
