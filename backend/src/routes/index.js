import express from 'express';
import authRoutes from './auth.routes.js';
import serviceRoutes from './service.routes.js';
import userRoutes from './user.routes.js';
import taskRoutes from './task.routes.js';
import demandeRoutes from './demandeRoutes.js';
import collaborationRoutes from './collaborationRoutes.js';
import messageRoutes from './messageRoutes.js';
import notificationRoutes from './notification.js';
import dashboardRoutes from './dashboardRoutes.js';
import serviceManagementRoutes from './serviceManagement.routes.js';
import userManagementRoutes from './userManagement.routes.js';

const router = express.Router();

// Routes d'authentification
router.use('/auth', authRoutes);

// Routes des services
router.use('/services', serviceRoutes);

// Routes des utilisateurs
router.use('/users', userRoutes);

// Routes des tâches
router.use('/tasks', taskRoutes);

// Routes des demandes
router.use('/demandes', demandeRoutes);

// Routes des collaborations
router.use('/collaborations', collaborationRoutes);

// Routes des messages
router.use('/messages', messageRoutes);

// Routes des notifications
router.use('/notifications', notificationRoutes);

// Routes du dashboard
router.use('/dashboard', dashboardRoutes);

// Routes de gestion des services
router.use('/service-management', serviceManagementRoutes);

// Routes de gestion des utilisateurs
router.use('/user-management', userManagementRoutes);

export default router;