import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'El usuario es requerido'],
    },
    nombre: {
      type: String,
      required: [true, 'El nombre es requerido'],
      trim: true,
    },
    avatar: {
      type: String,
      trim: true,
      default: '',
    },
    edad: {
      type: Number,
      required: [true, 'La edad es requerida'],
      min: [1, 'La edad mínima es 1'],
    },
    tipo: {
      type: String,
      enum: {
        values: ['adulto', 'niño'],
        message: "El tipo de perfil debe ser 'adulto' o 'niño'",
      },
      required: [true, 'El tipo de perfil es requerido'],
    },
    watchlist: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Game',
      },
    ],
  },
  {
    timestamps: true,
  }
);

const Profile = mongoose.model('Profile', profileSchema);

export default Profile;
