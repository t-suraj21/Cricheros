import express from 'express';
import {
  createTeam,
  getAllTeams,
  getTeamsByTournament,
  getTeam,
  addPlayer,
  updateTeamStats,
  deleteTeam,
} from '../controllers/team.controller.js';

const router = express.Router();

router.route('/').post(createTeam).get(getAllTeams);

router.route('/tournament/:tournamentId').get(getTeamsByTournament);

router.route('/:id').get(getTeam).delete(deleteTeam);

router.route('/:id/player').post(addPlayer);

router.route('/:id/stats').put(updateTeamStats);

export default router;
