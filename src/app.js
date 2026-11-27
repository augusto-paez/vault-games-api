import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes.js';

const app = express();

// En desarrollo se acepta cualquier origen; en producción se restringe a la URL del frontend.
app.use(
  cors({
    origin: process.env.FRONTEND_URL || '*',
  })
);
app.use(express.json());

app.get('/', (req, res) => {
  res.status(200).json({ message: 'Bienvenido a la API de Vault Games' });
});

app.use('/api/auth', authRoutes);

export default app;
