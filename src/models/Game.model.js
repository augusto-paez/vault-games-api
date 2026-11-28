import mongoose from 'mongoose';

const nonEmptyArrayValidator = {
  validator: (value) => Array.isArray(value) && value.length > 0,
  message: 'Debe incluir al menos un elemento',
};

const gameSchema = new mongoose.Schema(
  {
    titulo: {
      type: String,
      required: [true, 'El título es requerido'],
      trim: true,
    },
    descripcion: {
      type: String,
      required: [true, 'La descripción es requerida'],
      trim: true,
    },
    genero: {
      type: [String],
      required: [true, 'El género es requerido'],
      validate: nonEmptyArrayValidator,
    },
    plataformas: {
      type: [String],
      required: [true, 'Las plataformas son requeridas'],
      validate: nonEmptyArrayValidator,
    },
    edadMinima: {
      type: Number,
      required: [true, 'La edad mínima es requerida'],
      default: 0,
      min: [0, 'La edad mínima no puede ser negativa'],
    },
    portada: {
      type: String,
      required: [true, 'La portada es requerida'],
      trim: true,
    },
    anioLanzamiento: {
      type: Number,
      required: [true, 'El año de lanzamiento es requerido'],
    },
    desarrolladora: {
      type: String,
      required: [true, 'La desarrolladora es requerida'],
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const Game = mongoose.model('Game', gameSchema);

export default Game;
