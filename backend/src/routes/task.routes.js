import express from 'express';
import {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  getTasksByUser,
  addTaskAttachment,
  getTaskAttachments,
  downloadTaskAttachment,
  deleteTaskAttachment
} from '../controllers/task.controller.js';
import { authMiddleware, roleMiddleware } from '../middlewares/auth.middleware.js';
import { uploadTask } from '../middlewares/upload.js';

const router = express.Router();

// Middleware d'authentification pour toutes les routes de tâches
router.use(authMiddleware);

// Routes pour la gestion des tâches
router.get('/', getAllTasks);
router.get('/:id', getTaskById);

// Routes pour la gestion des tâches
router.post('/', roleMiddleware(['superadmin', 'directeur', 'sous_directeur']), createTask);
router.put('/:id', updateTask);
router.delete('/:id', deleteTask);

// Route pour récupérer les tâches d'un utilisateur
router.get('/user/:userId', getTasksByUser);

// Routes pour la gestion des pièces jointes
router.post('/:id/attachments', uploadTask.single('file'), addTaskAttachment);
router.get('/:id/attachments', getTaskAttachments);
router.get('/attachments/:attachmentId/download', downloadTaskAttachment);
router.delete('/attachments/:attachmentId', deleteTaskAttachment);

export default router;