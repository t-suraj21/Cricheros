import Team from '../models/Team.js';
import Player from '../models/Player.js';
import Tournament from '../models/Tournament.js';

// @desc    Create new team
// @route   POST /api/team
// @access  Public
export const createTeam = async (req, res) => {
  try {
    const { name, tournamentId, playerNames } = req.body;

    if (!name || !tournamentId) {
      return res.status(400).json({ message: 'Name and tournamentId are required' });
    }

    // Create team
    const team = await Team.create({
      name,
      tournament: tournamentId,
    });

    // Create players if provided
    if (playerNames && Array.isArray(playerNames)) {
      const players = await Promise.all(
        playerNames.map((playerName) =>
          Player.create({
            name: playerName,
            team: team._id,
          })
        )
      );
      team.players = players.map((p) => p._id);
      await team.save();
    }

    // Add team to tournament
    await Tournament.findByIdAndUpdate(tournamentId, {
      $push: { teams: team._id },
    });

    const populatedTeam = await Team.findById(team._id).populate('players');

    res.status(201).json({
      success: true,
      data: populatedTeam,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all teams for a tournament
// @route   GET /api/team/tournament/:tournamentId
// @access  Public
export const getTeamsByTournament = async (req, res) => {
  try {
    const teams = await Team.find({ tournament: req.params.tournamentId })
      .populate('players')
      .sort({ points: -1, nrr: -1 });

    res.status(200).json({
      success: true,
      count: teams.length,
      data: teams,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all teams
// @route   GET /api/team
// @access  Public
export const getAllTeams = async (req, res) => {
  try {
    const teams = await Team.find()
      .populate('players')
      .populate('tournament')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: teams.length,
      data: teams,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get single team
// @route   GET /api/team/:id
// @access  Public
export const getTeam = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id).populate('players');

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found',
      });
    }

    res.status(200).json({
      success: true,
      data: team,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Add player to team
// @route   POST /api/team/:id/player
// @access  Public
export const addPlayer = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Player name is required' });
    }

    const team = await Team.findById(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found',
      });
    }

    const player = await Player.create({
      name,
      team: team._id,
    });

    team.players.push(player._id);
    await team.save();

    const updatedTeam = await Team.findById(team._id).populate('players');

    res.status(201).json({
      success: true,
      data: updatedTeam,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update team stats (called after match completion)
// @route   PUT /api/team/:id/stats
// @access  Public
export const updateTeamStats = async (req, res) => {
  try {
    const team = await Team.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found',
      });
    }

    res.status(200).json({
      success: true,
      data: team,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete team
// @route   DELETE /api/team/:id
// @access  Public
export const deleteTeam = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found',
      });
    }

    // Delete all players
    await Player.deleteMany({ team: team._id });

    // Remove from tournament
    await Tournament.findByIdAndUpdate(team.tournament, {
      $pull: { teams: team._id },
    });

    await team.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Team deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
