import Tournament from '../models/Tournament.js';
import Team from '../models/Team.js';

// @desc    Create new tournament
// @route   POST /api/tournament
// @access  Public
export const createTournament = async (req, res) => {
  try {
    const { name, overs } = req.body;

    if (!name || !overs) {
      return res.status(400).json({ message: 'Name and overs are required' });
    }

    const tournament = await Tournament.create({
      name,
      overs,
    });

    res.status(201).json({
      success: true,
      data: tournament,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all tournaments
// @route   GET /api/tournament
// @access  Public
export const getAllTournaments = async (req, res) => {
  try {
    const tournaments = await Tournament.find()
      .populate('teams')
      .populate('matches')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tournaments.length,
      data: tournaments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get single tournament
// @route   GET /api/tournament/:id
// @access  Public
export const getTournament = async (req, res) => {
  try {
    const tournament = await Tournament.findById(req.params.id)
      .populate({
        path: 'teams',
        populate: { path: 'players' },
      })
      .populate({
        path: 'matches',
        populate: [
          { path: 'teamA' },
          { path: 'teamB' },
          { path: 'winner' },
        ],
      });

    if (!tournament) {
      return res.status(404).json({
        success: false,
        message: 'Tournament not found',
      });
    }

    res.status(200).json({
      success: true,
      data: tournament,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update tournament
// @route   PUT /api/tournament/:id
// @access  Public
export const updateTournament = async (req, res) => {
  try {
    const tournament = await Tournament.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!tournament) {
      return res.status(404).json({
        success: false,
        message: 'Tournament not found',
      });
    }

    res.status(200).json({
      success: true,
      data: tournament,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete tournament
// @route   DELETE /api/tournament/:id
// @access  Public
export const deleteTournament = async (req, res) => {
  try {
    const tournament = await Tournament.findByIdAndDelete(req.params.id);

    if (!tournament) {
      return res.status(404).json({
        success: false,
        message: 'Tournament not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Tournament deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
