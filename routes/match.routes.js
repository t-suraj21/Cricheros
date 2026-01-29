import express from 'express';
import {
  createMatch,
  getMatchesByTournament,
  getMatch,
  startMatch,
  addBall,
  deleteMatch,
  setToss,
  startInnings,
  recordBall,
  updateBatsman,
  updateBowler,
  pauseMatch,
  resumeMatch,
  getLiveMatches,
} from '../controllers/match.controller.js';

const router = express.Router();

router.route('/').post(createMatch);

router.route('/live/all').get(getLiveMatches);

router.route('/tournament/:tournamentId').get(getMatchesByTournament);

router.route('/:id').get(getMatch).delete(deleteMatch);

router.route('/:id/start').post(startMatch);

router.route('/:id/ball').post(addBall);

// Manual scoring routes
router.route('/:id/toss').post(setToss);

router.route('/:id/start-innings').post(startInnings);

router.route('/:id/record-ball').post(recordBall);

router.route('/:id/update-batsman').post(updateBatsman);

router.route('/:id/update-bowler').post(updateBowler);

router.route('/:id/pause').post(pauseMatch);

router.route('/:id/resume').post(resumeMatch);

export default router;
