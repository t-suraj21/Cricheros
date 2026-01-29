import express from 'express';
import {
  searchPlayers,
  searchTeams,
  searchMatches,
  searchTournaments,
  searchVenues,
  searchCoaches,
  getPlayerById,
  universalSearch,
} from '../controllers/search.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

// Universal search (all entities)
router.get('/all', universalSearch);

// Specific entity searches
router.get('/players', searchPlayers);
router.get('/teams', searchTeams);
router.get('/matches', searchMatches);
router.get('/tournaments', searchTournaments);
router.get('/venues', searchVenues);
router.get('/coaches', searchCoaches);

// Get details by ID
router.get('/players/:id', getPlayerById);

export default router;
