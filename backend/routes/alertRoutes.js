import express from 'express';
import { body } from 'express-validator';
import { getAlerts, createAlert, updateAlert } from '../controllers/alertController.js';
import auth from '../middleware/auth.js';

const router = express.Router();

router.use(auth);

// @route   GET /api/alerts
router.get('/', getAlerts);

// @route   POST /api/alerts
router.post('/', [
  body('patient').notEmpty().withMessage('Patient ID is required'),
  body('type').isIn(['emergency', 'risk', 'followup']).withMessage('Type must be emergency, risk, or followup'),
  body('severity').isIn(['low', 'medium', 'high', 'critical']).withMessage('Invalid severity'),
  body('message').notEmpty().withMessage('Alert message is required'),
], createAlert);

// @route   PUT /api/alerts/:id
router.put('/:id', updateAlert);

export default router;
