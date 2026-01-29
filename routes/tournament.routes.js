import express from 'express';
import {
  createTournament,
  getAllTournaments,
  getTournament,
  updateTournament,
  deleteTournament,
} from '../controllers/tournament.controller.js';

const router = express.Router();

router.route('/').post(createTournament).get(getAllTournaments);

router
  .route('/:id')
  .get(getTournament)
  .put(updateTournament)
  .delete(deleteTournament);

export default router;
