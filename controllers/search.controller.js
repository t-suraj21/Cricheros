import Player from '../models/Player.js';
import Team from '../models/Team.js';
import Match from '../models/Match.js';
import Tournament from '../models/Tournament.js';
import Venue from '../models/Venue.js';
import Coach from '../models/Coach.js';

// Search Players
export const searchPlayers = async (req, res) => {
  try {
    const { query, role, city, availability, page = 1, limit = 20 } = req.query;
    
    let filter = {};
    
    // Text search
    if (query) {
      filter.$or = [
        { name: { $regex: query, $options: 'i' } },
        { 'location.city': { $regex: query, $options: 'i' } },
        { role: { $regex: query, $options: 'i' } },
      ];
    }
    
    // Filters
    if (role) filter.role = role;
    if (city) filter['location.city'] = { $regex: city, $options: 'i' };
    if (availability) filter.availability = availability;
    
    const skip = (page - 1) * limit;
    
    const players = await Player.find(filter)
      .populate('team', 'name')
      .populate('user', 'name email')
      .limit(parseInt(limit))
      .skip(skip)
      .sort({ createdAt: -1 });
    
    const total = await Player.countDocuments(filter);
    
    res.status(200).json({
      success: true,
      data: players,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error searching players',
      error: error.message,
    });
  }
};

// Search Teams
export const searchTeams = async (req, res) => {
  try {
    const { query, tournament, page = 1, limit = 20 } = req.query;
    
    let filter = {};
    
    // Text search
    if (query) {
      filter.name = { $regex: query, $options: 'i' };
    }
    
    // Filters
    if (tournament) filter.tournament = tournament;
    
    const skip = (page - 1) * limit;
    
    const teams = await Team.find(filter)
      .populate('tournament', 'name status')
      .populate('players', 'name role')
      .limit(parseInt(limit))
      .skip(skip)
      .sort({ points: -1, createdAt: -1 });
    
    const total = await Team.countDocuments(filter);
    
    res.status(200).json({
      success: true,
      data: teams,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error searching teams',
      error: error.message,
    });
  }
};

// Search Matches
export const searchMatches = async (req, res) => {
  try {
    const { query, status, tournament, team, page = 1, limit = 20 } = req.query;
    
    let filter = {};
    
    // Filters
    if (status) filter.status = status;
    if (tournament) filter.tournament = tournament;
    if (team) {
      filter.$or = [
        { teamA: team },
        { teamB: team },
      ];
    }
    
    const skip = (page - 1) * limit;
    
    const matches = await Match.find(filter)
      .populate('tournament', 'name overs')
      .populate('teamA', 'name')
      .populate('teamB', 'name')
      .populate('winner', 'name')
      .populate('venue', 'name location')
      .limit(parseInt(limit))
      .skip(skip)
      .sort({ date: -1, createdAt: -1 });
    
    const total = await Match.countDocuments(filter);
    
    res.status(200).json({
      success: true,
      data: matches,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error searching matches',
      error: error.message,
    });
  }
};

// Search Tournaments
export const searchTournaments = async (req, res) => {
  try {
    const { query, status, page = 1, limit = 20 } = req.query;
    
    let filter = {};
    
    // Text search
    if (query) {
      filter.name = { $regex: query, $options: 'i' };
    }
    
    // Filters
    if (status) filter.status = status;
    
    const skip = (page - 1) * limit;
    
    const tournaments = await Tournament.find(filter)
      .populate('teams', 'name')
      .limit(parseInt(limit))
      .skip(skip)
      .sort({ createdAt: -1 });
    
    const total = await Tournament.countDocuments(filter);
    
    res.status(200).json({
      success: true,
      data: tournaments,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error searching tournaments',
      error: error.message,
    });
  }
};

// Search Venues
export const searchVenues = async (req, res) => {
  try {
    const { query, city, state, availability, surfaceType, page = 1, limit = 20 } = req.query;
    
    let filter = {};
    
    // Text search
    if (query) {
      filter.$or = [
        { name: { $regex: query, $options: 'i' } },
        { 'location.city': { $regex: query, $options: 'i' } },
        { 'location.state': { $regex: query, $options: 'i' } },
      ];
    }
    
    // Filters
    if (city) filter['location.city'] = { $regex: city, $options: 'i' };
    if (state) filter['location.state'] = { $regex: state, $options: 'i' };
    if (availability) filter.availability = availability;
    if (surfaceType) filter.surfaceType = surfaceType;
    
    const skip = (page - 1) * limit;
    
    const venues = await Venue.find(filter)
      .populate('owner', 'name email')
      .limit(parseInt(limit))
      .skip(skip)
      .sort({ rating: -1, createdAt: -1 });
    
    const total = await Venue.countDocuments(filter);
    
    res.status(200).json({
      success: true,
      data: venues,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error searching venues',
      error: error.message,
    });
  }
};

// Search Coaches
export const searchCoaches = async (req, res) => {
  try {
    const { query, specialization, city, availability, page = 1, limit = 20 } = req.query;
    
    let filter = {};
    
    // Text search
    if (query) {
      filter.$or = [
        { name: { $regex: query, $options: 'i' } },
        { 'location.city': { $regex: query, $options: 'i' } },
        { specialization: { $in: [new RegExp(query, 'i')] } },
      ];
    }
    
    // Filters
    if (specialization) filter.specialization = { $in: [specialization] };
    if (city) filter['location.city'] = { $regex: city, $options: 'i' };
    if (availability) filter.availability = availability;
    
    const skip = (page - 1) * limit;
    
    const coaches = await Coach.find(filter)
      .populate('user', 'name email')
      .limit(parseInt(limit))
      .skip(skip)
      .sort({ rating: -1, createdAt: -1 });
    
    const total = await Coach.countDocuments(filter);
    
    res.status(200).json({
      success: true,
      data: coaches,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error searching coaches',
      error: error.message,
    });
  }
};

// Get Player by ID
export const getPlayerById = async (req, res) => {
  try {
    const player = await Player.findById(req.params.id)
      .populate('team', 'name')
      .populate('user', 'name email phone');
    
    if (!player) {
      return res.status(404).json({
        success: false,
        message: 'Player not found',
      });
    }
    
    res.status(200).json({
      success: true,
      data: player,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching player',
      error: error.message,
    });
  }
};

// Universal Search (searches across all entities)
export const universalSearch = async (req, res) => {
  try {
    const { query, page = 1, limit = 10 } = req.query;
    
    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required',
      });
    }
    
    const searchRegex = { $regex: query, $options: 'i' };
    
    // Search in parallel
    const [players, teams, matches, tournaments, venues, coaches] = await Promise.all([
      Player.find({ name: searchRegex }).populate('team', 'name').limit(5),
      Team.find({ name: searchRegex }).populate('tournament', 'name').limit(5),
      Match.find({})
        .populate('teamA', 'name')
        .populate('teamB', 'name')
        .populate('tournament', 'name')
        .limit(5),
      Tournament.find({ name: searchRegex }).limit(5),
      Venue.find({ 
        $or: [
          { name: searchRegex },
          { 'location.city': searchRegex },
        ]
      }).limit(5),
      Coach.find({ name: searchRegex }).populate('user', 'name').limit(5),
    ]);
    
    res.status(200).json({
      success: true,
      data: {
        players,
        teams,
        matches,
        tournaments,
        venues,
        coaches,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error performing search',
      error: error.message,
    });
  }
};
