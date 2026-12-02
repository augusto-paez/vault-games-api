# Vault Games API

Provee autenticación con JWT, gestión del catálogo de videojuegos, perfiles de usuario y watchlist por perfil.

## Stack

- **Runtime:** Node.js
- **Framework:** Express 5
- **Base de datos:** MongoDB Atlas con Mongoose
- **Autenticación:** JWT + bcrypt
- **Deployment:** Render

## Endpoints

### Auth — `/api/auth`

| Método | Ruta | Acceso | Descripción |
|--------|------|--------|-------------|
| POST | `/register` | Público | Registra un nuevo usuario |
| POST | `/login` | Público | Inicia sesión y devuelve un JWT |

### Juegos — `/api/games`

| Método | Ruta | Acceso | Descripción |
|--------|------|--------|-------------|
| GET | `/` | Público | Lista juegos con filtros y paginado |
| GET | `/:id` | Público | Detalle de un juego |
| POST | `/` | Admin | Crea un juego |
| PUT | `/:id` | Admin | Actualiza un juego |
| DELETE | `/:id` | Admin | Elimina un juego |

**Query params del listado:** `page`, `limit`, `genre`, `platform`, `maxAge`, `search`

### Perfiles — `/api/profiles`

| Método | Ruta | Acceso | Descripción |
|--------|------|--------|-------------|
| GET | `/` | Usuario autenticado | Lista los perfiles del usuario |
| POST | `/` | Usuario autenticado | Crea un perfil |
| GET | `/:id` | Usuario autenticado | Detalle de un perfil |
| PUT | `/:id` | Usuario autenticado | Actualiza un perfil |
| DELETE | `/:id` | Usuario autenticado | Elimina un perfil |
| POST | `/:id/watchlist` | Usuario autenticado | Agrega un juego a la watchlist |
| DELETE | `/:id/watchlist/:gameId` | Usuario autenticado | Quita un juego de la watchlist |

## Instalación

```bash
pnpm install
```

## Variables de entorno

Crear un `.env` en la raíz basándose en `.env.example`:

```
PORT=3000
MONGODB_URI=
JWT_SECRET=
FRONTEND_URL=
RAWG_API_KEY=
```

## Scripts

```bash
pnpm run dev          # Servidor en modo desarrollo con nodemon
pnpm run start        # Servidor en producción
pnpm run import:rawg  # Importa juegos desde la API de RAWG
```

### Importación desde RAWG

Requiere `RAWG_API_KEY` en el `.env`. Evita duplicados por título.

```bash
pnpm run import:rawg                              # 3 páginas × 40 juegos
pnpm run import:rawg --pages 5 --start-page 4    # 5 páginas desde la página 4
```

Opciones: `--pages` (default 3), `--page-size` (default 40, máx 40), `--start-page` (default 1).

## Estructura del proyecto

```
src/
├── config/
│   └── db.js                   # Conexión a MongoDB Atlas
├── controllers/
│   ├── auth.controller.js
│   ├── game.controller.js
│   └── profile.controller.js
├── middleware/
│   ├── auth.middleware.js      # Verificación del JWT
│   └── role.middleware.js      # Verificación de rol admin
├── models/
│   ├── User.model.js
│   ├── Game.model.js
│   └── Profile.model.js
├── routes/
│   ├── auth.routes.js
│   ├── game.routes.js
│   └── profile.routes.js
├── seeds/
│   └── rawg-import.js          # Script de importación desde RAWG
├── services/
│   ├── auth.service.js
│   ├── game.service.js
│   └── profile.service.js
└── app.js
server.js
```

## Despliegue en Render

1. Crear un nuevo Web Service apuntando al repositorio.
2. Build command: `pnpm install`
3. Start command: `pnpm run start`
4. Agregar las variables de entorno en el panel de Render.
