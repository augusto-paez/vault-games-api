import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.model.js';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

const createHttpError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const generateToken = (user) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('La variable de entorno JWT_SECRET no está definida');
  }

  // El payload solo incluye id y role para no exponer datos sensibles en el token.
  return jwt.sign({ id: user._id, role: user.role }, secret, { expiresIn: '7d' });
};

const formatUserResponse = (user) => ({
  _id: user._id,
  nombre: user.nombre,
  email: user.email,
  role: user.role,
});

export const registerUser = async ({ nombre, email, password }) => {
  if (!nombre?.trim() || !email?.trim() || !password) {
    throw createHttpError(400, 'Todos los campos son requeridos: nombre, email y password');
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (!EMAIL_REGEX.test(normalizedEmail)) {
    throw createHttpError(400, 'El formato del email no es válido');
  }

  if (typeof password !== 'string' || password.length < 6) {
    throw createHttpError(400, 'La contraseña debe tener al menos 6 caracteres');
  }

  const existingUser = await User.findOne({ email: normalizedEmail }).lean();
  if (existingUser) {
    throw createHttpError(400, 'El email ya está registrado');
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({
    nombre: nombre.trim(),
    email: normalizedEmail,
    password: hashedPassword,
  });

  const token = generateToken(user);
  return {
    token,
    user: formatUserResponse(user),
  };
};

export const loginUser = async ({ email, password }) => {
  if (!email?.trim() || !password) {
    throw createHttpError(400, 'Email y password requeridos');
  }

  const normalizedEmail = email.trim().toLowerCase();
  // El campo password tiene select: false en el schema, por eso se solicita explícitamente aquí.
  const user = await User.findOne({ email: normalizedEmail }).select('+password');
  if (!user) {
    throw createHttpError(401, 'Credenciales incorrectas');
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw createHttpError(401, 'Credenciales incorrectas');
  }

  const token = generateToken(user);
  return {
    token,
    user: formatUserResponse(user),
  };
};
