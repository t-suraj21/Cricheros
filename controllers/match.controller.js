import Match from '../models/Match.js';
import Team from '../models/Team.js';
import Tournament from '../models/Tournament.js';
import Player from '../models/Player.js';

// Helper: Calculate overs from balls
const ballsToOvers = (balls) => {
  const overs = Math.floor(balls / 6);
  const remainingBalls = balls % 6;
  return parseFloat(`${overs}.${remainingBalls}`);
};

// Helper: Calculate NRR
const calculateNRR = (team) => {
  if (team.oversPlayed === 0 || team.oversBowled === 0) return 0;
  
  const runRate = team.runsScored / team.oversPlayed;
  const concededRate = team.runsConceded / team.oversBowled;
  return parseFloat((runRate - concededRate).toFixed(3));
};

// Helper: Check if match has exceeded max duration (1 day)
const hasExceededMaxDuration = (match) => {
  if (!match.matchStartTime) return false;
  
  const maxDuration = 24 * 60 * 60 * 1000; // 1 day in milliseconds
  const currentTime = new Date().getTime();
  const startTime = new Date(match.matchStartTime).getTime();
  const elapsedTime = currentTime - startTime - (match.totalPausedDuration || 0);
  
  return elapsedTime >= maxDuration;
};

// Helper: Check if any match is currently live
const hasLiveMatch = async (excludeMatchId = null) => {
  const query = { status: { $in: ['live', 'paused'] } };
  if (excludeMatchId) {
    query._id = { $ne: excludeMatchId };
  }
  const liveMatch = await Match.findOne(query);
  return liveMatch !== null;
};

// @desc    Create new match
// @route   POST /api/match
// @access  Public
export const createMatch = async (req, res) => {
  try {
    const { tournamentId, teamAId, teamBId, overs } = req.body;

    if (!tournamentId || !teamAId || !teamBId || !overs) {
      return res.status(400).json({
        message: 'Tournament, teams, and overs are required',
      });
    }

    if (teamAId === teamBId) {
      return res.status(400).json({
        message: 'Team A and Team B must be different',
      });
    }

    const match = await Match.create({
      tournament: tournamentId,
      teamA: teamAId,
      teamB: teamBId,
      overs,
    });

    // Add match to tournament
    await Tournament.findByIdAndUpdate(tournamentId, {
      $push: { matches: match._id },
    });

    const populatedMatch = await Match.findById(match._id)
      .populate('teamA')
      .populate('teamB');

    res.status(201).json({
      success: true,
      data: populatedMatch,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all matches for a tournament
// @route   GET /api/match/tournament/:tournamentId
// @access  Public
export const getMatchesByTournament = async (req, res) => {
  try {
    const matches = await Match.find({ tournament: req.params.tournamentId })
      .populate('teamA')
      .populate('teamB')
      .populate('winner')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: matches.length,
      data: matches,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get single match
// @route   GET /api/match/:id
// @access  Public
export const getMatch = async (req, res) => {
  try {
    const match = await Match.findById(req.params.id)
      .populate({
        path: 'teamA',
        populate: { path: 'players' }
      })
      .populate({
        path: 'teamB',
        populate: { path: 'players' }
      })
      .populate('winner')
      .populate({
        path: 'innings.battingTeam',
        populate: { path: 'players' }
      })
      .populate({
        path: 'innings.bowlingTeam',
        populate: { path: 'players' }
      })
      .populate('innings.currentBatsmen')
      .populate('innings.currentBowler');

    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match not found',
      });
    }

    // Log the innings data for debugging
    if (match.innings.length > 0) {
      const lastInnings = match.innings[match.innings.length - 1];
      console.log('GET Match - Last innings currentBatsmen:', lastInnings.currentBatsmen);
      console.log('GET Match - Last innings currentBowler:', lastInnings.currentBowler);
      console.log('GET Match - Batting team players count:', lastInnings.battingTeam?.players?.length);
    }

    res.status(200).json({
      success: true,
      data: match,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Start match (set toss, create innings)
// @route   POST /api/match/:id/start
// @access  Public
export const startMatch = async (req, res) => {
  try {
    const { tossWinner, tossDecision } = req.body;

    const match = await Match.findById(req.params.id);

    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match not found',
      });
    }

    if (match.status !== 'scheduled') {
      return res.status(400).json({
        success: false,
        message: 'Match already started or completed',
      });
    }

    // Determine batting and bowling teams
    let battingTeam, bowlingTeam;
    if (tossDecision === 'bat') {
      battingTeam = tossWinner;
      bowlingTeam = tossWinner === match.teamA.toString() ? match.teamB : match.teamA;
    } else {
      bowlingTeam = tossWinner;
      battingTeam = tossWinner === match.teamA.toString() ? match.teamB : match.teamA;
    }

    // Create first innings
    match.tossWinner = tossWinner;
    match.tossDecision = tossDecision;
    match.status = 'live';
    match.currentInnings = 0;
    match.innings = [
      {
        battingTeam,
        bowlingTeam,
        runs: 0,
        wickets: 0,
        balls: 0,
        overs: 0,
        ballByBall: [],
      },
    ];

    await match.save();

    const updatedMatch = await Match.findById(match._id)
      .populate('teamA')
      .populate('teamB');

    res.status(200).json({
      success: true,
      data: updatedMatch,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Add ball to match (handled by Socket.IO, but available as REST too)
// @route   POST /api/match/:id/ball
// @access  Public
export const addBall = async (req, res) => {
  try {
    const { runs, isWicket, isExtra, extraType, batsmanId, bowlerId } = req.body;

    const match = await Match.findById(req.params.id);

    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match not found',
      });
    }

    if (match.status !== 'live') {
      return res.status(400).json({
        success: false,
        message: 'Match is not live',
      });
    }

    const currentInnings = match.innings[match.currentInnings];

    // Update innings based on ball
    currentInnings.runs += runs || 0;

    // Only increment balls for legal deliveries
    if (!isExtra || extraType === 'bye' || extraType === 'legbye') {
      currentInnings.balls += 1;
      currentInnings.overs = ballsToOvers(currentInnings.balls);
    }

    if (isWicket) {
      currentInnings.wickets += 1;
    }

    if (isExtra) {
      if (extraType === 'wide') {
        currentInnings.extras.wides += 1;
      } else if (extraType === 'noball') {
        currentInnings.extras.noBalls += 1;
      } else if (extraType === 'bye') {
        currentInnings.extras.byes += runs || 0;
      } else if (extraType === 'legbye') {
        currentInnings.extras.legByes += runs || 0;
      }
    }

    // Add ball to ball-by-ball
    currentInnings.ballByBall.push({
      over: Math.floor(currentInnings.balls / 6),
      ball: currentInnings.balls % 6,
      runs: runs || 0,
      isWicket: isWicket || false,
      isExtra: isExtra || false,
      extraType: extraType || null,
      batsman: batsmanId || null,
      bowler: bowlerId || null,
    });

    // Check if innings is complete
    const maxBalls = match.overs * 6;
    const maxWickets = 10;

    if (currentInnings.balls >= maxBalls || currentInnings.wickets >= maxWickets) {
      // Innings complete, check if match is complete
      if (match.currentInnings === 0) {
        // Start second innings
        const firstInnings = match.innings[0];
        const secondBattingTeam =
          firstInnings.battingTeam.toString() === match.teamA.toString()
            ? match.teamB
            : match.teamA;
        const secondBowlingTeam = firstInnings.battingTeam;

        match.innings.push({
          battingTeam: secondBattingTeam,
          bowlingTeam: secondBowlingTeam,
          runs: 0,
          wickets: 0,
          balls: 0,
          overs: 0,
          ballByBall: [],
        });
        match.currentInnings = 1;
      } else {
        // Match complete, determine winner
        await completeMatch(match);
      }
    } else if (match.currentInnings === 1) {
      // Check if chasing team has won
      const firstInnings = match.innings[0];
      const secondInnings = match.innings[1];
      if (secondInnings.runs > firstInnings.runs) {
        await completeMatch(match);
      }
    }

    await match.save();

    const updatedMatch = await Match.findById(match._id)
      .populate('teamA')
      .populate('teamB');

    res.status(200).json({
      success: true,
      data: updatedMatch,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Helper function to complete match and update team stats
const completeMatch = async (match) => {
  match.status = 'completed';

  const firstInnings = match.innings[0];
  const secondInnings = match.innings[1];

  let winner, loser, resultText;

  if (secondInnings.runs > firstInnings.runs) {
    // Batting second team wins
    winner = secondInnings.battingTeam._id || secondInnings.battingTeam;
    loser = firstInnings.battingTeam;
    const wicketsLeft = 10 - secondInnings.wickets;
    const winnerName = secondInnings.battingTeam.name || (await Team.findById(winner)).name;
    resultText = `${winnerName} won by ${wicketsLeft} wickets`;
  } else if (firstInnings.runs > secondInnings.runs) {
    // Batting first team wins
    winner = firstInnings.battingTeam._id || firstInnings.battingTeam;
    loser = secondInnings.battingTeam;
    const runsMargin = firstInnings.runs - secondInnings.runs;
    const winnerName = firstInnings.battingTeam.name || (await Team.findById(winner)).name;
    resultText = `${winnerName} won by ${runsMargin} runs`;
  } else {
    // Match tied
    resultText = 'Match tied';
  }

  match.winner = winner;
  match.resultText = resultText;

  // Update team stats
  const teamA = await Team.findById(match.teamA);
  const teamB = await Team.findById(match.teamB);

  // Determine which team batted first
  const teamABattedFirst = firstInnings.battingTeam.toString() === teamA._id.toString();

  if (teamABattedFirst) {
    // Team A batted in first innings, Team B in second
    updateTeamStats(teamA, firstInnings.runs, firstInnings.overs, secondInnings.runs, secondInnings.overs, winner?.toString() === teamA._id.toString());
    updateTeamStats(teamB, secondInnings.runs, secondInnings.overs, firstInnings.runs, firstInnings.overs, winner?.toString() === teamB._id.toString());
  } else {
    // Team B batted in first innings, Team A in second
    updateTeamStats(teamB, firstInnings.runs, firstInnings.overs, secondInnings.runs, secondInnings.overs, winner?.toString() === teamB._id.toString());
    updateTeamStats(teamA, secondInnings.runs, secondInnings.overs, firstInnings.runs, firstInnings.overs, winner?.toString() === teamA._id.toString());
  }

  await teamA.save();
  await teamB.save();
};

const updateTeamStats = (team, runsScored, oversPlayed, runsConceded, oversBowled, isWinner) => {
  team.matchesPlayed += 1;
  if (isWinner) {
    team.wins += 1;
    team.points += 2;
  } else {
    team.losses += 1;
  }

  team.runsScored += runsScored;
  team.oversPlayed += oversPlayed;
  team.runsConceded += runsConceded;
  team.oversBowled += oversBowled;
  team.nrr = calculateNRR(team);
};

// @desc    Set toss
// @route   POST /api/match/:id/toss
// @access  Public
export const setToss = async (req, res) => {
  try {
    const { tossWinner, tossDecision } = req.body;

    const match = await Match.findById(req.params.id)
      .populate('teamA')
      .populate('teamB');

    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match not found',
      });
    }

    match.tossWinner = tossWinner;
    match.tossDecision = tossDecision;
    await match.save();

    res.status(200).json({
      success: true,
      data: match,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Start innings
// @route   POST /api/match/:id/start-innings
// @access  Public
export const startInnings = async (req, res) => {
  try {
    const { battingTeamId, bowlingTeamId, striker, nonStriker, bowler } = req.body;

    const match = await Match.findById(req.params.id)
      .populate('teamA')
      .populate('teamB');

    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match not found',
      });
    }

    // Check if any other match is live (only for first innings)
    if (match.innings.length === 0) {
      const liveMatchExists = await hasLiveMatch(match._id);
      if (liveMatchExists) {
        return res.status(400).json({
          success: false,
          message: 'Another match is currently in progress. Please complete it before starting a new match.',
        });
      }
      // Set match start time
      match.matchStartTime = new Date();
    }

    const inningsNumber = match.innings.length + 1;
    
    console.log('Starting innings with players:', { striker, nonStriker, bowler });
    
    const newInnings = {
      battingTeam: battingTeamId,
      bowlingTeam: bowlingTeamId,
      runs: 0,
      wickets: 0,
      balls: 0,
      overs: 0,
      inningsNumber,
      currentBatsmen: [striker, nonStriker],
      currentBowler: bowler,
      ballByBall: [],
      extras: {
        wides: 0,
        noBalls: 0,
        byes: 0,
        legByes: 0,
      },
    };

    match.innings.push(newInnings);
    match.status = 'live';
    match.currentInnings = inningsNumber;
    
    // Mark the innings path as modified to ensure Mongoose saves the nested changes
    match.markModified('innings');
    
    console.log('Before save - innings currentBatsmen:', match.innings[match.innings.length - 1].currentBatsmen);
    console.log('Before save - innings currentBowler:', match.innings[match.innings.length - 1].currentBowler);
    
    await match.save();
    
    console.log('After save - fetching updated match...');

    const updatedMatch = await Match.findById(req.params.id)
      .populate({ path: 'teamA', populate: { path: 'players' } })
      .populate({ path: 'teamB', populate: { path: 'players' } })
      .populate({ path: 'innings.battingTeam', populate: { path: 'players' } })
      .populate({ path: 'innings.bowlingTeam', populate: { path: 'players' } })
      .populate('innings.currentBatsmen')
      .populate('innings.currentBowler');

    const lastInnings = updatedMatch.innings[updatedMatch.innings.length - 1];
    console.log('After populate - currentBatsmen:', lastInnings.currentBatsmen);
    console.log('After populate - currentBowler:', lastInnings.currentBowler);

    res.status(200).json({
      success: true,
      data: updatedMatch,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Record ball
// @route   POST /api/match/:id/record-ball
// @access  Public
export const recordBall = async (req, res) => {
  try {
    const { runs, isWicket, extraType, batsman, nonStriker, bowler } = req.body;

    const match = await Match.findById(req.params.id)
      .populate({ path: 'teamA', populate: { path: 'players' } })
      .populate({ path: 'teamB', populate: { path: 'players' } })
      .populate({ path: 'innings.battingTeam', populate: { path: 'players' } })
      .populate({ path: 'innings.bowlingTeam', populate: { path: 'players' } })
      .populate('innings.currentBatsmen')
      .populate('innings.currentBowler');

    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match not found',
      });
    }

    if (match.status !== 'live') {
      return res.status(400).json({
        success: false,
        message: 'Match is not live',
      });
    }

    // Check if match has exceeded max duration
    if (hasExceededMaxDuration(match)) {
      match.status = 'abandoned';
      match.resultText = 'Match abandoned - exceeded maximum duration (24 hours)';
      await match.save();
      return res.status(400).json({
        success: false,
        message: 'Match has exceeded maximum duration of 24 hours and has been abandoned',
      });
    }

    const currentInnings = match.innings[match.innings.length - 1];
    const isExtra = extraType !== null && extraType !== undefined;

    // Create ball record
    const ballData = {
      over: Math.floor(currentInnings.balls / 6),
      ball: (currentInnings.balls % 6) + 1,
      runs: runs,
      isWicket: isWicket,
      isExtra: isExtra,
      extraType: extraType,
      batsman: batsman,
      bowler: bowler,
      timestamp: new Date(),
    };

    currentInnings.ballByBall.push(ballData);

    // Update innings stats
    currentInnings.runs += runs;

    if (isWicket) {
      currentInnings.wickets += 1;
    }

    // Handle extras
    if (isExtra) {
      if (extraType === 'wide') {
        currentInnings.extras.wides += 1;
        // Wide doesn't count as a legal ball
      } else if (extraType === 'noball') {
        currentInnings.extras.noBalls += 1;
        // No ball doesn't count as a legal ball
      } else if (extraType === 'bye') {
        currentInnings.extras.byes += runs;
        currentInnings.balls += 1;
      } else if (extraType === 'legbye') {
        currentInnings.extras.legByes += runs;
        currentInnings.balls += 1;
      }
    } else {
      // Legal ball
      currentInnings.balls += 1;
    }

    // Update overs
    currentInnings.overs = ballsToOvers(currentInnings.balls);

    // Update current batsmen and bowler to persist the current state
    // This ensures when match is paused/resumed or reloaded, we know who's playing
    // Always update current players to maintain state (even on wickets)
    if (batsman && nonStriker) {
      currentInnings.currentBatsmen = [batsman, nonStriker]; // striker, non-striker
    }
    if (bowler) {
      currentInnings.currentBowler = bowler;
    }
    // Mark innings as modified to ensure Mongoose saves the nested changes
    match.markModified('innings');

    // Check if innings is complete
    const maxOvers = match.overs;
    const maxBalls = maxOvers * 6;

    if (currentInnings.wickets >= 10 || currentInnings.balls >= maxBalls) {
      // Innings complete
      if (match.innings.length === 1) {
        // First innings complete, prepare for second innings
        match.status = 'innings-break';
      } else {
        // Second innings complete, match complete
        await completeMatch(match);
      }
    } else if (match.innings.length === 2) {
      // Check if target achieved in second innings
      const targetRuns = match.innings[0].runs + 1;
      if (currentInnings.runs >= targetRuns) {
        await completeMatch(match);
      }
    }

    await match.save();

    const updatedMatch = await Match.findById(req.params.id)
      .populate({ path: 'teamA', populate: { path: 'players' } })
      .populate({ path: 'teamB', populate: { path: 'players' } })
      .populate('winner')
      .populate({ path: 'innings.battingTeam', populate: { path: 'players' } })
      .populate({ path: 'innings.bowlingTeam', populate: { path: 'players' } })
      .populate('innings.currentBatsmen')
      .populate('innings.currentBowler');

    res.status(200).json({
      success: true,
      data: updatedMatch,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update batsman
// @route   POST /api/match/:id/update-batsman
// @access  Public
export const updateBatsman = async (req, res) => {
  try {
    const { position, playerId } = req.body; // position: 'striker' or 'nonStriker'

    const match = await Match.findById(req.params.id)
      .populate({ path: 'teamA', populate: { path: 'players' } })
      .populate({ path: 'teamB', populate: { path: 'players' } })
      .populate({ path: 'innings.battingTeam', populate: { path: 'players' } })
      .populate({ path: 'innings.bowlingTeam', populate: { path: 'players' } })
      .populate('innings.currentBatsmen')
      .populate('innings.currentBowler');

    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match not found',
      });
    }

    const currentInnings = match.innings[match.innings.length - 1];
    
    if (!currentInnings) {
      return res.status(400).json({
        success: false,
        message: 'No innings found in match',
      });
    }
    
    // Initialize currentBatsmen array if it doesn't exist
    if (!currentInnings.currentBatsmen) {
      currentInnings.currentBatsmen = [null, null];
    }
    
    if (position === 'striker') {
      currentInnings.currentBatsmen[0] = playerId;
    } else if (position === 'nonStriker') {
      currentInnings.currentBatsmen[1] = playerId;
    }

    // Mark innings as modified to ensure Mongoose saves the nested changes
    match.markModified('innings');

    await match.save();

    const updatedMatch = await Match.findById(req.params.id)
      .populate({ path: 'teamA', populate: { path: 'players' } })
      .populate({ path: 'teamB', populate: { path: 'players' } })
      .populate({ path: 'innings.battingTeam', populate: { path: 'players' } })
      .populate({ path: 'innings.bowlingTeam', populate: { path: 'players' } })
      .populate('innings.currentBatsmen')
      .populate('innings.currentBowler');

    res.status(200).json({
      success: true,
      data: updatedMatch,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update bowler
// @route   POST /api/match/:id/update-bowler
// @access  Public
export const updateBowler = async (req, res) => {
  try {
    const { playerId } = req.body;

    const match = await Match.findById(req.params.id)
      .populate({ path: 'teamA', populate: { path: 'players' } })
      .populate({ path: 'teamB', populate: { path: 'players' } })
      .populate({ path: 'innings.battingTeam', populate: { path: 'players' } })
      .populate({ path: 'innings.bowlingTeam', populate: { path: 'players' } })
      .populate('innings.currentBatsmen')
      .populate('innings.currentBowler');

    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match not found',
      });
    }

    const currentInnings = match.innings[match.innings.length - 1];
    
    if (!currentInnings) {
      return res.status(400).json({
        success: false,
        message: 'No innings found in match',
      });
    }
    
    currentInnings.currentBowler = playerId;

    // Mark innings as modified to ensure Mongoose saves the nested changes
    match.markModified('innings');

    await match.save();

    const updatedMatch = await Match.findById(req.params.id)
      .populate({ path: 'teamA', populate: { path: 'players' } })
      .populate({ path: 'teamB', populate: { path: 'players' } })
      .populate({ path: 'innings.battingTeam', populate: { path: 'players' } })
      .populate({ path: 'innings.bowlingTeam', populate: { path: 'players' } })
      .populate('innings.currentBatsmen')
      .populate('innings.currentBowler');

    res.status(200).json({
      success: true,
      data: updatedMatch,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete match
// @route   DELETE /api/match/:id
// @access  Public
export const deleteMatch = async (req, res) => {
  try {
    const match = await Match.findById(req.params.id);

    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match not found',
      });
    }

    // Remove from tournament
    await Tournament.findByIdAndUpdate(match.tournament, {
      $pull: { matches: match._id },
    });

    await match.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Match deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Pause match
// @route   POST /api/match/:id/pause
// @access  Public
export const pauseMatch = async (req, res) => {
  try {
    const match = await Match.findById(req.params.id)
      .populate({ path: 'teamA', populate: { path: 'players' } })
      .populate({ path: 'teamB', populate: { path: 'players' } })
      .populate({ path: 'innings.battingTeam', populate: { path: 'players' } })
      .populate({ path: 'innings.bowlingTeam', populate: { path: 'players' } })
      .populate('innings.currentBatsmen')
      .populate('innings.currentBowler');

    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match not found',
      });
    }

    if (match.status !== 'live') {
      return res.status(400).json({
        success: false,
        message: 'Only live matches can be paused',
      });
    }

    match.status = 'paused';
    match.isPaused = true;
    match.pausedAt = new Date();
    await match.save();

    res.status(200).json({
      success: true,
      data: match,
      message: 'Match paused successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Resume match
// @route   POST /api/match/:id/resume
// @access  Public
export const resumeMatch = async (req, res) => {
  try {
    const match = await Match.findById(req.params.id)
      .populate({ path: 'teamA', populate: { path: 'players' } })
      .populate({ path: 'teamB', populate: { path: 'players' } })
      .populate({ path: 'innings.battingTeam', populate: { path: 'players' } })
      .populate({ path: 'innings.bowlingTeam', populate: { path: 'players' } })
      .populate('innings.currentBatsmen')
      .populate('innings.currentBowler');

    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match not found',
      });
    }

    if (match.status !== 'paused') {
      return res.status(400).json({
        success: false,
        message: 'Only paused matches can be resumed',
      });
    }

    // Check if match has exceeded max duration
    if (hasExceededMaxDuration(match)) {
      match.status = 'abandoned';
      match.resultText = 'Match abandoned - exceeded maximum duration (24 hours)';
      await match.save();
      return res.status(400).json({
        success: false,
        message: 'Match has exceeded maximum duration of 24 hours and has been abandoned',
      });
    }

    // Calculate paused duration
    if (match.pausedAt) {
      const pauseDuration = new Date().getTime() - new Date(match.pausedAt).getTime();
      match.totalPausedDuration = (match.totalPausedDuration || 0) + pauseDuration;
    }

    match.status = 'live';
    match.isPaused = false;
    match.pausedAt = null;
    await match.save();

    res.status(200).json({
      success: true,
      data: match,
      message: 'Match resumed successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all live matches
// @route   GET /api/match/live/all
// @access  Public
export const getLiveMatches = async (req, res) => {
  try {
    const matches = await Match.find({ status: { $in: ['live', 'paused'] } })
      .populate('teamA')
      .populate('teamB')
      .populate('winner')
      .populate('innings.battingTeam')
      .populate('innings.bowlingTeam')
      .sort({ matchStartTime: -1 });

    res.status(200).json({
      success: true,
      count: matches.length,
      data: matches,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
