import express from 'express';
import { getAllServices, getServiceById, createService, updateService, deleteService } from '../controllers/service.controller.js';
import { authMiddleware, roleMiddleware } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Routes publiques (accessibles à tous)
router.get('/', getAllServices);
router.get('/:id', getServiceById);

// Routes protégées (nécessitent authentification et rôle directeur)
router.post('/', authMiddleware, roleMiddleware(['superadmin', 'directeur', 'sous_directeur']), createService);
router.put('/:id', authMiddleware, roleMiddleware(['superadmin', 'directeur', 'sous_directeur']), updateService);
router.delete('/:id', authMiddleware, roleMiddleware(['superadmin', 'directeur', 'sous_directeur']), deleteService);

export default router;