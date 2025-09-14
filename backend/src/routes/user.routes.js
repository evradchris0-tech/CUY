import express from 'express';
import { 
  getAllUsers, 
  getUserById, 
  createUser, 
  updateUser, 
  updateUserPassword,
  deleteUser, 
  getUsersByService 
} from '../controllers/user.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Middleware d'authentification pour toutes les routes utilisateur
router.use(authMiddleware);

// Routes pour la gestion des utilisateurs
router.get('/', getAllUsers);
router.get('/:id', getUserById);
router.post('/', createUser);
router.put('/:id', updateUser);
router.put('/:id/password', updateUserPassword);
router.delete('/:id', deleteUser);

// Route pour récupérer les utilisateurs par service
router.get('/service/:serviceId', getUsersByService);

export default router;