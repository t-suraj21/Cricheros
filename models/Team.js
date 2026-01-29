import mongoose from 'mongoose';

const teamSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Team name is required'],
      trim: true,
    },
    tournament: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tournament',
      required: true,
    },
    players: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Player',
      },
    ],
    // Match statistics
    matchesPlayed: {
      type: Number,
      default: 0,
    },
    wins: {
      type: Number,
      default: 0,
    },
    losses: {
      type: Number,
      default: 0,
    },
    ties: {
      type: Number,
      default: 0,
    },
    noResult: {
      type: Number,
      default: 0,
    },
    points: {
      type: Number,
      default: 0,
    },
    // For NRR calculation
    runsScored: {
      type: Number,
      default: 0,
    },
    oversPlayed: {
      type: Number,
      default: 0,
    },
    runsConceded: {
      type: Number,
      default: 0,
    },
    oversBowled: {
      type: Number,
      default: 0,
    },
    nrr: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const Team = mongoose.model('Team', teamSchema);

export default Team;
