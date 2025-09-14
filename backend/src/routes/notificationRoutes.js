import express from 'express';
import {
  getUserNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  createNotification,
  getNotificationsByType,
  getUnreadNotifications
} from '../controllers/notificationController.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Toutes les routes nécessitent une authentification
router.use(authMiddleware);

// Routes pour les notifications
router.get('/', getUserNotifications);
router.get('/unread-count', getUnreadCount);
router.get('/unread', getUnreadNotifications);
router.get('/type/:type', getNotificationsByType);
router.post('/', createNotification);
router.put('/:notificationId/read', markAsRead);
router.put('/mark-all-read', markAllAsRead);
router.delete('/:notificationId', deleteNotification);

export default router;