import express from 'express';
import { getMessages, sendMessage, getRecentChats, getChatHistoryByRoom } from '../controllers/messageController.js';
import auth from '../middleware/auth.js';

const router = express.Router();

router.use(auth);

// @route   GET /api/messages
router.get('/', getRecentChats);

// @route   GET /api/messages/:otherUserId
router.get('/:otherUserId', getMessages);

// @route   GET /api/messages/history/:roomId
router.get('/history/:roomId', getChatHistoryByRoom);

// @route   POST /api/messages
router.post('/', sendMessage);

export default router;
