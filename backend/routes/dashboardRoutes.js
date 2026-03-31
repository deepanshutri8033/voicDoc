import express from 'express';
import { getStats, getVillageStats } from '../controllers/dashboardController.js';
import auth from '../middleware/auth.js';

const router = express.Router();

router.use(auth);

// @route   GET /api/dashboard/stats
router.get('/stats', getStats);

// @route   GET /api/dashboard/village-stats
router.get('/village-stats', getVillageStats);

export default router;
