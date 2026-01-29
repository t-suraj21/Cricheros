import Match from '../models/Match.js';
import Team from '../models/Team.js';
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

// Helper function to complete match and update team stats
const completeMatch = async (match) => {
  match.status = 'completed';

  const firstInnings = match.innings[0];
  const secondInnings = match.innings[1];

  let winner, loser, resultText;

  if (secondInnings.runs > firstInnings.runs) {
    winner = secondInnings.battingTeam;
    loser = firstInnings.battingTeam;
    const wicketsLeft = 10 - secondInnings.wickets;
    resultText = `Team won by ${wicketsLeft} wickets`;
  } else if (firstInnings.runs > secondInnings.runs) {
    winner = firstInnings.battingTeam;
    loser = secondInnings.battingTeam;
    const runsMargin = firstInnings.runs - secondInnings.runs;
    resultText = `Team won by ${runsMargin} runs`;
  } else {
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
    updateTeamStats(teamA, firstInnings.runs, firstInnings.overs, secondInnings.runs, secondInnings.overs, winner?.toString() === teamA._id.toString());
    updateTeamStats(teamB, secondInnings.runs, secondInnings.overs, firstInnings.runs, firstInnings.overs, winner?.toString() === teamB._id.toString());
  } else {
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

export default function initializeScoreSocket(io) {
  io.on('connection', (socket) => {
    console.log('🔌 Client connected:', socket.id);

    // Join match room
    socket.on('join-match', (matchId) => {
      socket.join(matchId);
      console.log(`📍 Socket ${socket.id} joined match: ${matchId}`);
    });

    // Handle ball addition
    socket.on('add-ball', async (data) => {
      try {
        const { matchId, runs, isWicket, isExtra, extraType, batsmanId, bowlerId } = data;

        const match = await Match.findById(matchId)
          .populate('teamA')
          .populate('teamB')
          .populate('winner');

        if (!match) {
          socket.emit('error', { message: 'Match not found' });
          return;
        }

        if (match.status !== 'live') {
          socket.emit('error', { message: 'Match is not live' });
          return;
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

        let inningsComplete = false;

        if (currentInnings.balls >= maxBalls || currentInnings.wickets >= maxWickets) {
          inningsComplete = true;
          // Innings complete, check if match is complete
          if (match.currentInnings === 0) {
            // Start second innings
            const firstInnings = match.innings[0];
            const secondBattingTeam =
              firstInnings.battingTeam.toString() === match.teamA._id.toString()
                ? match.teamB._id
                : match.teamA._id;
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

            io.to(matchId).emit('innings-change', {
              message: 'Innings change',
              inningsNumber: 2,
            });
          } else {
            // Match complete, determine winner
            await completeMatch(match);
            
            const updatedMatch = await Match.findById(matchId)
              .populate('teamA')
              .populate('teamB')
              .populate('winner');

            io.to(matchId).emit('match-end', {
              message: 'Match completed',
              match: updatedMatch,
            });
          }
        } else if (match.currentInnings === 1) {
          // Check if chasing team has won
          const firstInnings = match.innings[0];
          const secondInnings = match.innings[1];
          if (secondInnings.runs > firstInnings.runs) {
            await completeMatch(match);
            
            const updatedMatch = await Match.findById(matchId)
              .populate('teamA')
              .populate('teamB')
              .populate('winner');

            io.to(matchId).emit('match-end', {
              message: 'Match completed',
              match: updatedMatch,
            });
          }
        }

        await match.save();

        const updatedMatch = await Match.findById(matchId)
          .populate('teamA')
          .populate('teamB')
          .populate('winner');

        // Broadcast score update to all clients in the match room
        io.to(matchId).emit('score-update', {
          match: updatedMatch,
          ball: {
            runs: runs || 0,
            isWicket: isWicket || false,
            isExtra: isExtra || false,
            extraType: extraType || null,
          },
        });

        console.log(`⚾ Ball added to match ${matchId}: ${runs || 0} runs`);
      } catch (error) {
        console.error('Error adding ball:', error);
        socket.emit('error', { message: error.message });
      }
    });

    // Leave match room
    socket.on('leave-match', (matchId) => {
      socket.leave(matchId);
      console.log(`📍 Socket ${socket.id} left match: ${matchId}`);
    });

    socket.on('disconnect', () => {
      console.log('🔌 Client disconnected:', socket.id);
    });
  });
}
