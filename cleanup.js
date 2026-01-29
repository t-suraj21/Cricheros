import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Player from './models/Player.js';
import Team from './models/Team.js';
import Tournament from './models/Tournament.js';
import Venue from './models/Venue.js';
import Coach from './models/Coach.js';
import connectDB from './config/db.js';

dotenv.config();

const cleanupDatabase = async () => {
  try {
    await connectDB();

    console.log('🗑️  Removing all seeded data from database...');

    // Delete all data from collections
    const results = await Promise.all([
      Player.deleteMany({}),
      Team.deleteMany({}),
      Tournament.deleteMany({}),
      Venue.deleteMany({}),
      Coach.deleteMany({}),
    ]);

    console.log('✅ Database cleaned successfully!');
    console.log(`Deleted:`);
    console.log(`  - ${results[0].deletedCount} players`);
    console.log(`  - ${results[1].deletedCount} teams`);
    console.log(`  - ${results[2].deletedCount} tournaments`);
    console.log(`  - ${results[3].deletedCount} venues`);
    console.log(`  - ${results[4].deletedCount} coaches`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error cleaning database:', error);
    process.exit(1);
  }
};

cleanupDatabase();
