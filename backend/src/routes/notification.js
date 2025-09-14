import express from 'express';
import notificationController from '../controllers/notificationController.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Toutes les routes nécessitent une authentification
router.use(authMiddleware);

// GET /api/notifications - Récupérer toutes les notifications de l'utilisateur
router.get('/', notificationController.getUserNotifications);

// GET /api/notifications/unread-count - Récupérer le nombre de notifications non lues
router.get('/unread-count', notificationController.getUnreadCount);

// GET /api/notifications/unread - Récupérer les notifications non lues
router.get('/unread', notificationController.getUnreadNotifications);

// GET /api/notifications/type/:type - Récupérer les notifications par type
router.get('/type/:type', notificationController.getNotificationsByType);

// PUT /api/notifications/:notificationId/read - Marquer une notification comme lue
router.put('/:notificationId/read', notificationController.markAsRead);

// PUT /api/notifications/mark-all-read - Marquer toutes les notifications comme lues
router.put('/mark-all-read', notificationController.markAllAsRead);

// DELETE /api/notifications/:notificationId - Supprimer une notification
router.delete('/:notificationId', notificationController.deleteNotification);

// POST /api/notifications - Créer une nouvelle notification
router.post('/', notificationController.createNotification);

export default router;