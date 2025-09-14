import express from 'express';
import {
  getUserCollaborations,
  createCollaboration,
  getCollaborationDetails,
  addMember,
  removeMember,
  updateMemberRole,
  deleteCollaboration
} from '../controllers/collaborationController.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Toutes les routes nécessitent une authentification
router.use(authMiddleware);

// Routes pour les collaborations
router.get('/', getUserCollaborations);
router.post('/', createCollaboration);
router.get('/:id', getCollaborationDetails);
router.delete('/:id', deleteCollaboration);

// Routes pour la gestion des membres
router.post('/:id/members', addMember);
router.delete('/:id/members/:userId', removeMember);
router.put('/:id/members/:userId/role', updateMemberRole);

export default router;