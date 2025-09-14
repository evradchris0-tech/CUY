import express from 'express';
import demandeController from '../controllers/demandeController.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { uploadDemande } from '../middlewares/upload.js';

const router = express.Router();

// Routes protégées par authentification
router.use(authMiddleware);

// Créer une nouvelle demande
router.post('/', demandeController.createDemande);

// Obtenir toutes les demandes
router.get('/', demandeController.getAllDemandes);

// Obtenir une demande spécifique
router.get('/:id', demandeController.getDemandeById);

// Mettre à jour une demande
router.put('/:id', demandeController.updateDemande);

// Supprimer une demande
router.delete('/:id', demandeController.deleteDemande);

// Obtenir les demandes d'un utilisateur
router.get('/user/:user_id', demandeController.getUserDemandes);

// Obtenir les demandes par service
router.get('/service/:service_id', demandeController.getDemandesByService);

// Assigner une demande à un utilisateur
router.patch('/:id/assign', demandeController.assignDemande);

// Gestion des commentaires
router.post('/:demande_id/comments', demandeController.addComment);
router.get('/:demande_id/comments', demandeController.getComments);

// Gestion des pièces jointes
router.post('/:demande_id/attachments', uploadDemande.single('file'), demandeController.addAttachment);
router.get('/:demande_id/attachments', demandeController.getAttachments);
router.get('/attachments/:id/download', demandeController.downloadAttachment);
router.put('/attachments/:id', uploadDemande.single('file'), demandeController.updateAttachment);
router.delete('/attachments/:id', demandeController.deleteAttachment);

export default router;