import express from 'express';
import { analyzePatientRisk, getHighRiskPatients } from '../controllers/riskController.js';
import auth from '../middleware/auth.js';

const router = express.Router();

router.use(auth);

// @route   POST /api/risk/analyze
router.post('/analyze', analyzePatientRisk);

// @route   GET /api/risk/high-risk
router.get('/high-risk', getHighRiskPatients);

export default router;
