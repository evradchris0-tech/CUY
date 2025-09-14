import express from 'express';
import {
  createDirection,
  createSousDirection,
  createService,
  getAllDirections,
  getAllSousDirections,
  getAllServices,
  getDirectionById,
  getSousDirectionById,
  getServiceById,
  updateDirection,
  updateSousDirection,
  updateService,
  deleteService
} from '../controllers/serviceManagement.controller.js';
import {
  authMiddleware,
  superAdminMiddleware,
  directionManagementMiddleware,
  sousDirectionManagementMiddleware,
  serviceManagementMiddleware
} from '../middlewares/auth.middleware.js';

const router = express.Router();

// Toutes les routes nécessitent une authentification
router.use(authMiddleware);

// Routes pour les directions
router.post('/directions', superAdminMiddleware, createDirection);
router.get('/directions', getAllDirections);
router.get('/directions/:directionId', getDirectionById);
router.put('/directions/:directionId', directionManagementMiddleware, updateDirection);

// Routes pour les sous-directions
router.post('/sous-directions', createSousDirection);
router.get('/sous-directions', getAllSousDirections);
router.get('/sous-directions/:sousDirectionId', getSousDirectionById);
router.put('/sous-directions/:sousDirectionId', sousDirectionManagementMiddleware, updateSousDirection);

// Routes pour les services
router.post('/services', createService);
router.get('/services', getAllServices);
router.get('/services/:serviceId', getServiceById);
router.put('/services/:serviceId', serviceManagementMiddleware, updateService);

// Routes pour supprimer (SuperAdmin uniquement)
router.delete('/directions/:directionId', superAdminMiddleware, deleteService);
router.delete('/sous-directions/:sousDirectionId', superAdminMiddleware, deleteService);
router.delete('/services/:serviceId', superAdminMiddleware, deleteService);

export default router;