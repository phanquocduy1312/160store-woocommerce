import express from 'express';
import { getNotifications, markAsRead, markAllAsRead, deleteNotification } from '../controller/notificationController.js';
import { authenticateToken, isAdmin } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Only admin can access notifications for now, or users can access their own if we expand.
// Assuming these are system/admin notifications.

router.get('/', authenticateToken, getNotifications);
router.put('/read-all', authenticateToken, markAllAsRead);
router.put('/:id/read', authenticateToken, markAsRead);
router.delete('/:id', authenticateToken, deleteNotification);

export default router;
