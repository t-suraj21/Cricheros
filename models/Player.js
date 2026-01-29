import mongoose from 'mongoose';

const playerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Player name is required'],
      trim: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
    },
    role: {
      type: String,
      enum: ['Batsman', 'Bowler', 'All-rounder', 'Wicket-keeper', 'Batting All-rounder', 'Bowling All-rounder'],
      default: 'Batsman',
    },
    battingStyle: {
      type: String,
      enum: ['Right-hand', 'Left-hand'],
    },
    bowlingStyle: {
      type: String,
      enum: ['Right-arm Fast', 'Left-arm Fast', 'Right-arm Medium', 'Left-arm Medium', 'Right-arm Spin', 'Left-arm Spin', 'N/A'],
    },
    location: {
      city: String,
      state: String,
    },
    age: Number,
    contactNumber: String,
    email: String,
    bio: String,
    availability: {
      type: String,
      enum: ['Available', 'Not Available'],
      default: 'Available',
    },
    profileImage: String,
    // Batting stats
    runs: {
      type: Number,
      default: 0,
    },
    balls: {
      type: Number,
      default: 0,
    },
    fours: {
      type: Number,
      default: 0,
    },
    sixes: {
      type: Number,
      default: 0,
    },
    // Bowling stats
    wickets: {
      type: Number,
      default: 0,
    },
    overs: {
      type: Number,
      default: 0,
    },
    runsConceded: {
      type: Number,
      default: 0,
    },
    maidens: {
      type: Number,
      default: 0,
    },
    matchesPlayed: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Add text index for search
playerSchema.index({ name: 'text', role: 'text', 'location.city': 'text' });

const Player = mongoose.model('Player', playerSchema);

export default Player;
