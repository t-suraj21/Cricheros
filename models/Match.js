import mongoose from 'mongoose';

const ballSchema = new mongoose.Schema({
  over: Number,
  ball: Number,
  runs: Number,
  isWicket: Boolean,
  isExtra: Boolean,
  extraType: String, // 'wide', 'noball', 'bye', 'legbye'
  batsman: { type: mongoose.Schema.Types.ObjectId, ref: 'Player' },
  bowler: { type: mongoose.Schema.Types.ObjectId, ref: 'Player' },
  timestamp: { type: Date, default: Date.now },
});

const inningsSchema = new mongoose.Schema({
  inningsNumber: {
    type: Number,
    required: true,
  },
  battingTeam: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    required: true,
  },
  bowlingTeam: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    required: true,
  },
  runs: {
    type: Number,
    default: 0,
  },
  wickets: {
    type: Number,
    default: 0,
  },
  balls: {
    type: Number,
    default: 0,
  },
  overs: {
    type: Number,
    default: 0,
  },
  extras: {
    wides: { type: Number, default: 0 },
    noBalls: { type: Number, default: 0 },
    byes: { type: Number, default: 0 },
    legByes: { type: Number, default: 0 },
  },
  ballByBall: [ballSchema],
  currentBatsmen: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Player' }],
  currentBowler: { type: mongoose.Schema.Types.ObjectId, ref: 'Player' },
});

const matchSchema = new mongoose.Schema(
  {
    tournament: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tournament',
      required: true,
    },
    teamA: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      required: true,
    },
    teamB: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      required: true,
    },
    venue: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Venue',
    },
    overs: {
      type: Number,
      required: true,
    },
    tossWinner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
    },
    tossDecision: {
      type: String,
      enum: ['bat', 'bowl'],
    },
    innings: [inningsSchema],
    currentInnings: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['scheduled', 'live', 'paused', 'completed', 'abandoned'],
      default: 'scheduled',
    },
    isPaused: {
      type: Boolean,
      default: false,
    },
    pausedAt: {
      type: Date,
    },
    matchStartTime: {
      type: Date,
    },
    totalPausedDuration: {
      type: Number,
      default: 0, // in milliseconds
    },
    winner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
    },
    resultText: {
      type: String,
    },
    matchDate: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

const Match = mongoose.model('Match', matchSchema);

export default Match;
