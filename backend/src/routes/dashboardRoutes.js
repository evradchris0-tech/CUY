import express from 'express';
import { 
  getDashboardStats, 
  getRecentDemandes, 
  getRecentTasks, 
  getRecentActivities,
  getPerformanceData 
} from '../controllers/dashboard.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Toutes les routes nécessitent une authentification
router.use(authMiddleware);

// Route pour obtenir les statistiques du dashboard
router.get('/stats', getDashboardStats);

// Route pour obtenir les demandes récentes
router.get('/recent-demandes', getRecentDemandes);

// Route pour obtenir les tâches récentes
router.get('/recent-tasks', getRecentTasks);

// Route pour obtenir les activités récentes
router.get('/recent-activities', getRecentActivities);

// Route pour obtenir les données de performance mensuelles (directeur seulement)
router.get('/performance-data', getPerformanceData);

export default router;