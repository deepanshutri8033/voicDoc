import express from 'express';
import { getNotifications, markAsRead, markAllAsRead, sendNotificationHandler } from '../controllers/notificationController.js';
import auth from '../middleware/auth.js';
import roleAuth from '../middleware/roleAuth.js';

const router = express.Router();

router.use(auth);

// @route   GET /api/notifications
router.get('/', getNotifications);

// @route   PUT /api/notifications/read-all
router.put('/read-all', markAllAsRead);

// @route   PUT /api/notifications/:id/read
router.put('/:id/read', markAsRead);

// @route   POST /api/notifications/send (Doctor/Admin only)
router.post('/send', roleAuth('doctor', 'admin'), sendNotificationHandler);

export default router;
