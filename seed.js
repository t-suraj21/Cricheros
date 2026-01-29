import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Player from './models/Player.js';
import Team from './models/Team.js';
import Tournament from './models/Tournament.js';
import Venue from './models/Venue.js';
import Coach from './models/Coach.js';
import User from './models/User.js';
import connectDB from './config/db.js';

dotenv.config();

// Sample data
const seedData = async () => {
  try {
    await connectDB();

    // Clear existing data
    console.log('Clearing existing data...');
    await Promise.all([
      Player.deleteMany({}),
      Team.deleteMany({}),
      Tournament.deleteMany({}),
      Venue.deleteMany({}),
      Coach.deleteMany({}),
    ]);

    // Create sample venues
    console.log('Creating venues...');
    const venues = await Venue.create([
      {
        name: 'Wankhede Stadium',
        location: {
          city: 'Mumbai',
          state: 'Maharashtra',
          address: 'D Road, Churchgate',
          pincode: '400020',
        },
        capacity: 33000,
        facilities: ['Floodlights', 'Pavilion', 'Practice Nets', 'Dressing Rooms'],
        surfaceType: 'Turf',
        availability: 'Available',
        pricePerDay: 50000,
        contactNumber: '+91-9876543210',
        rating: 4.8,
        totalReviews: 120,
      },
      {
        name: 'M. Chinnaswamy Stadium',
        location: {
          city: 'Bangalore',
          state: 'Karnataka',
          address: 'Cubbon Park',
          pincode: '560001',
        },
        capacity: 40000,
        facilities: ['Floodlights', 'Pavilion', 'VIP Lounge'],
        surfaceType: 'Turf',
        availability: 'Available',
        pricePerDay: 45000,
        contactNumber: '+91-9876543211',
        rating: 4.7,
        totalReviews: 95,
      },
      {
        name: 'Eden Gardens',
        location: {
          city: 'Kolkata',
          state: 'West Bengal',
          address: 'BBD Bagh',
          pincode: '700021',
        },
        capacity: 66000,
        facilities: ['Floodlights', 'Pavilion', 'Practice Nets', 'Museum'],
        surfaceType: 'Turf',
        availability: 'Available',
        pricePerDay: 55000,
        rating: 4.9,
        totalReviews: 150,
      },
    ]);

    // Create sample coaches
    console.log('Creating coaches...');
    const coaches = await Coach.create([
      {
        name: 'Rahul Dravid',
        specialization: ['Batting', 'All-round'],
        experience: 15,
        certifications: [
          { name: 'Level 3 Coaching', issuedBy: 'BCCI', year: 2015 },
          { name: 'Sports Psychology', issuedBy: 'NIS', year: 2018 },
        ],
        location: { city: 'Bangalore', state: 'Karnataka' },
        contactNumber: '+91-9876543212',
        email: 'rahul.coach@cricket.com',
        bio: 'Former Indian cricket captain with 15 years of coaching experience',
        availability: 'Available',
        feePerSession: 5000,
        rating: 4.9,
        totalReviews: 85,
        studentsCoached: 150,
        achievements: ['Coached U-19 World Cup winning team', 'IPL Championship'],
      },
      {
        name: 'Zaheer Khan',
        specialization: ['Bowling'],
        experience: 12,
        certifications: [
          { name: 'Fast Bowling Coach', issuedBy: 'BCCI', year: 2016 },
        ],
        location: { city: 'Mumbai', state: 'Maharashtra' },
        contactNumber: '+91-9876543213',
        email: 'zaheer.coach@cricket.com',
        bio: 'Specialized in fast bowling techniques and strategies',
        availability: 'Available',
        feePerSession: 4500,
        rating: 4.8,
        totalReviews: 67,
        studentsCoached: 120,
        achievements: ['Developed 20+ professional bowlers'],
      },
      {
        name: 'VVS Laxman',
        specialization: ['Batting', 'Fielding'],
        experience: 10,
        certifications: [
          { name: 'NCA Coaching Certificate', issuedBy: 'BCCI', year: 2017 },
        ],
        location: { city: 'Hyderabad', state: 'Telangana' },
        contactNumber: '+91-9876543214',
        email: 'vvs.coach@cricket.com',
        bio: 'Expert in technical batting and fielding techniques',
        availability: 'Available',
        feePerSession: 4800,
        rating: 4.7,
        totalReviews: 72,
        studentsCoached: 95,
      },
    ]);

    // Create sample tournament
    console.log('Creating tournament...');
    const tournament = await Tournament.create({
      name: 'Mumbai Premier League 2026',
      overs: 20,
      status: 'ongoing',
    });

    // Create sample teams
    console.log('Creating teams...');
    const teams = await Team.create([
      {
        name: 'Mumbai Strikers',
        tournament: tournament._id,
        matchesPlayed: 5,
        wins: 3,
        losses: 2,
        points: 6,
        runsScored: 850,
        ballsFaced: 600,
        runsConceded: 780,
        ballsBowled: 600,
      },
      {
        name: 'Chennai Champions',
        tournament: tournament._id,
        matchesPlayed: 5,
        wins: 4,
        losses: 1,
        points: 8,
        runsScored: 920,
        ballsFaced: 600,
        runsConceded: 750,
        ballsBowled: 600,
      },
      {
        name: 'Bangalore Blasters',
        tournament: tournament._id,
        matchesPlayed: 4,
        wins: 2,
        losses: 2,
        points: 4,
        runsScored: 680,
        ballsFaced: 480,
        runsConceded: 690,
        ballsBowled: 480,
      },
      {
        name: 'Delhi Daredevils',
        tournament: tournament._id,
        matchesPlayed: 4,
        wins: 1,
        losses: 3,
        points: 2,
        runsScored: 620,
        ballsFaced: 480,
        runsConceded: 730,
        ballsBowled: 480,
      },
    ]);

    // Create sample players
    console.log('Creating players...');
    const players = [];
    
    const playerData = [
      // Mumbai Strikers players
      { name: 'Rohit Sharma', role: 'Batsman', battingStyle: 'Right-hand', city: 'Mumbai', state: 'Maharashtra', team: teams[0]._id, runs: 425, balls: 280, fours: 45, sixes: 18, wickets: 0, matchesPlayed: 5 },
      { name: 'Jasprit Bumrah', role: 'Bowler', bowlingStyle: 'Right-arm Fast', city: 'Ahmedabad', state: 'Gujarat', team: teams[0]._id, runs: 25, balls: 15, wickets: 12, overs: 20, runsConceded: 180, matchesPlayed: 5 },
      { name: 'Hardik Pandya', role: 'All-rounder', battingStyle: 'Right-hand', bowlingStyle: 'Right-arm Medium', city: 'Baroda', state: 'Gujarat', team: teams[0]._id, runs: 280, balls: 165, fours: 25, sixes: 15, wickets: 8, overs: 18, runsConceded: 220, matchesPlayed: 5 },
      
      // Chennai Champions players
      { name: 'MS Dhoni', role: 'Wicket-keeper', battingStyle: 'Right-hand', city: 'Ranchi', state: 'Jharkhand', team: teams[1]._id, runs: 385, balls: 240, fours: 32, sixes: 20, wickets: 0, matchesPlayed: 5 },
      { name: 'Ravindra Jadeja', role: 'All-rounder', battingStyle: 'Left-hand', bowlingStyle: 'Left-arm Spin', city: 'Jamnagar', state: 'Gujarat', team: teams[1]._id, runs: 245, balls: 160, fours: 22, sixes: 8, wickets: 10, overs: 20, runsConceded: 160, matchesPlayed: 5 },
      { name: 'Deepak Chahar', role: 'Bowler', bowlingStyle: 'Right-arm Medium', city: 'Agra', state: 'Uttar Pradesh', team: teams[1]._id, runs: 35, balls: 25, wickets: 11, overs: 19, runsConceded: 190, matchesPlayed: 5 },
      
      // Bangalore Blasters players
      { name: 'Virat Kohli', role: 'Batsman', battingStyle: 'Right-hand', city: 'Delhi', state: 'Delhi', team: teams[2]._id, runs: 395, balls: 260, fours: 42, sixes: 12, wickets: 0, matchesPlayed: 4 },
      { name: 'Yuzvendra Chahal', role: 'Bowler', bowlingStyle: 'Right-arm Spin', city: 'Jind', state: 'Haryana', team: teams[2]._id, runs: 18, balls: 12, wickets: 9, overs: 16, runsConceded: 155, matchesPlayed: 4 },
      { name: 'AB de Villiers', role: 'Batsman', battingStyle: 'Right-hand', city: 'Pretoria', state: 'South Africa', team: teams[2]._id, runs: 340, balls: 200, fours: 35, sixes: 16, wickets: 0, matchesPlayed: 4 },
      
      // Delhi Daredevils players
      { name: 'Shikhar Dhawan', role: 'Batsman', battingStyle: 'Left-hand', city: 'Delhi', state: 'Delhi', team: teams[3]._id, runs: 310, balls: 220, fours: 38, sixes: 8, wickets: 0, matchesPlayed: 4 },
      { name: 'Rishabh Pant', role: 'Wicket-keeper', battingStyle: 'Left-hand', city: 'Roorkee', state: 'Uttarakhand', team: teams[3]._id, runs: 265, balls: 155, fours: 22, sixes: 14, wickets: 0, matchesPlayed: 4 },
      { name: 'Kagiso Rabada', role: 'Bowler', bowlingStyle: 'Right-arm Fast', city: 'Johannesburg', state: 'South Africa', team: teams[3]._id, runs: 15, balls: 10, wickets: 10, overs: 16, runsConceded: 170, matchesPlayed: 4 },
    ];

    for (const data of playerData) {
      const player = await Player.create({
        name: data.name,
        team: data.team,
        role: data.role,
        battingStyle: data.battingStyle,
        bowlingStyle: data.bowlingStyle,
        location: { city: data.city, state: data.state },
        age: Math.floor(Math.random() * 15) + 20, // 20-35 years
        contactNumber: `+91-${Math.floor(Math.random() * 9000000000) + 1000000000}`,
        email: `${data.name.toLowerCase().replace(/\s+/g, '.')}@cricket.com`,
        bio: `Professional cricket player specializing in ${data.role}`,
        availability: 'Available',
        runs: data.runs,
        balls: data.balls,
        fours: data.fours || 0,
        sixes: data.sixes || 0,
        wickets: data.wickets,
        overs: data.overs || 0,
        runsConceded: data.runsConceded || 0,
        matchesPlayed: data.matchesPlayed,
      });
      players.push(player);
    }

    // Update teams with players
    await Team.findByIdAndUpdate(teams[0]._id, { players: players.slice(0, 3).map(p => p._id) });
    await Team.findByIdAndUpdate(teams[1]._id, { players: players.slice(3, 6).map(p => p._id) });
    await Team.findByIdAndUpdate(teams[2]._id, { players: players.slice(6, 9).map(p => p._id) });
    await Team.findByIdAndUpdate(teams[3]._id, { players: players.slice(9, 12).map(p => p._id) });

    // Update tournament with teams
    await Tournament.findByIdAndUpdate(tournament._id, { teams: teams.map(t => t._id) });

    console.log('✅ Database seeded successfully!');
    console.log(`Created:`);
    console.log(`  - ${venues.length} venues`);
    console.log(`  - ${coaches.length} coaches`);
    console.log(`  - 1 tournament`);
    console.log(`  - ${teams.length} teams`);
    console.log(`  - ${players.length} players`);

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
