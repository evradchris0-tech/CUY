import express from 'express';
import { register, login, getProfile, updateProfile, verifyToken } from '../controllers/auth.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Routes publiques
router.post('/register', register);
router.post('/login', login);
router.get('/verify', verifyToken);

// Routes protégées (nécessitent authentification)
router.get('/profile', authMiddleware, getProfile);
router.put('/profile', authMiddleware, updateProfile);

export default router;