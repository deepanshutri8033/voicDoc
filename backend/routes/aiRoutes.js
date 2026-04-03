import express from 'express';
import { getAIChatResponse } from '../controllers/aiController.js';
import auth from '../middleware/auth.js';

const router = express.Router();

router.use(auth);

// @route   POST /api/ai/chat
router.post('/chat', getAIChatResponse);

export default router;
