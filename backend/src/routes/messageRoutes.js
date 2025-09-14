import express from 'express';
import {
  getMessages,
  sendMessage,
  updateMessage,
  deleteMessage,
  markMessagesAsRead,
  getUnreadCount,
  uploadMessageFile
} from '../controllers/messageController.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Toutes les routes nécessitent une authentification
router.use(authMiddleware);

// Routes pour les messages
router.get('/collaboration/:collaborationId', getMessages);
router.post('/collaboration/:collaborationId', uploadMessageFile, sendMessage);
router.put('/:messageId', updateMessage);
router.delete('/:messageId', deleteMessage);

// Routes pour le statut de lecture
router.post('/collaboration/:collaborationId/read', markMessagesAsRead);
router.get('/collaboration/:collaborationId/unread-count', getUnreadCount);

export default router;