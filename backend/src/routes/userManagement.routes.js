import express from 'express';
import {
  createUser,
  getUsersByDirection,
  getUsersBySousDirection,
  getUsersByService,
  updateUserRole,
  deleteUser,
  getHierarchy,
  getUsersHierarchy
} from '../controllers/userManagement.controller.js';
import {
  authMiddleware,
  superAdminMiddleware,
  directionManagementMiddleware,
  sousDirectionManagementMiddleware,
  serviceManagementMiddleware,
  userCreationMiddleware
} from '../middlewares/auth.middleware.js';

const router = express.Router();

// Toutes les routes nécessitent une authentification
router.use(authMiddleware);

// Routes pour la création d'utilisateurs avec vérification de hiérarchie
router.post('/create', userCreationMiddleware, createUser);

// Routes pour la gestion des utilisateurs par direction
router.get('/direction/:directionId', directionManagementMiddleware, getUsersByDirection);

// Routes pour la gestion des utilisateurs par sous-direction
router.get('/sous-direction/:sousDirectionId', sousDirectionManagementMiddleware, getUsersBySousDirection);

// Routes pour la gestion des utilisateurs par service
router.get('/service/:serviceId', serviceManagementMiddleware, getUsersByService);

// Routes pour la modification des rôles
router.put('/:userId/role', updateUserRole);

// Routes pour la suppression d'utilisateurs
router.delete('/:userId', deleteUser);

// Route pour obtenir la hiérarchie complète (SuperAdmin et Directeur)
router.get('/hierarchy', getHierarchy);

// Route pour obtenir la hiérarchie des utilisateurs avec relations manager-subordonné
router.get('/users-hierarchy', getUsersHierarchy);

export default router;