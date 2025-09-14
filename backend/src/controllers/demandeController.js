import pool from '../config/db.js';
import { getIO } from '../index.js';

const demandeController = {
  // Créer une nouvelle demande
  createDemande: async (req, res) => {
    try {
      const { subject, description, user_id, priority = 'medium', direction_id, sous_direction_id, service_id, assigned_to } = req.body;
      
      // Récupérer les informations organisationnelles de l'utilisateur
      const userQuery = await pool.query(
        'SELECT direction_id, sous_direction_id, service_id FROM users WHERE id = $1',
        [user_id]
      );
      
      if (userQuery.rows.length === 0) {
        return res.status(404).json({ error: 'Utilisateur non trouvé' });
      }
      
      const userOrgInfo = userQuery.rows[0];
      
      // Utiliser les IDs organisationnels de l'utilisateur si non fournis dans la requête
      const finalDirectionId = direction_id || userOrgInfo.direction_id;
      const finalSousDirectionId = sous_direction_id || userOrgInfo.sous_direction_id;
      const finalServiceId = service_id || userOrgInfo.service_id;
      
      const result = await pool.query(
        'INSERT INTO demandes (subject, description, user_id, priority, direction_id, sous_direction_id, service_id, assigned_to) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *',
        [subject, description, user_id, priority, finalDirectionId, finalSousDirectionId, finalServiceId, assigned_to]
      );
      
      // Émettre un événement WebSocket pour notifier la création de demande
      const io = getIO();
      if (io) {
        io.emit('demande-updated', {
          type: 'demande-created',
          demande: result.rows[0]
        });
      }
      
      res.status(201).json(result.rows[0]);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Obtenir toutes les demandes avec informations des utilisateurs et services
  getAllDemandes: async (req, res) => {
    try {
      const userId = req.user.id;
      const userRole = req.user.role;
      
      // Debug info removed
      
      let query;
      let params = [];
      
      if (userRole === 'superadmin') {
        // SuperAdmin voit toutes les demandes
        query = `
          SELECT d.*, u.name as user_name, u.email as user_email, 
                 dir.name as direction_name, sd.name as sous_direction_name, s.name as service_name, a.name as assigned_name,
                 u.name as requester
          FROM demandes d
          LEFT JOIN users u ON d.user_id = u.id
          LEFT JOIN directions dir ON d.direction_id = dir.id
          LEFT JOIN sous_directions sd ON d.sous_direction_id = sd.id
          LEFT JOIN services s ON d.service_id = s.id
          LEFT JOIN users a ON d.assigned_to = a.id
          ORDER BY d.submission_date DESC
        `;
      } else if (userRole === 'directeur') {
        // Directeur voit les demandes de sa direction
        query = `
          SELECT d.*, u.name as user_name, u.email as user_email, 
                 dir.name as direction_name, sd.name as sous_direction_name, s.name as service_name, a.name as assigned_name,
                 u.name as requester
          FROM demandes d
          LEFT JOIN users u ON d.user_id = u.id
          LEFT JOIN directions dir ON d.direction_id = dir.id
          LEFT JOIN sous_directions sd ON d.sous_direction_id = sd.id
          LEFT JOIN services s ON d.service_id = s.id
          LEFT JOIN users a ON d.assigned_to = a.id
          WHERE d.direction_id = (SELECT direction_id FROM users WHERE id = $1)
          ORDER BY d.submission_date DESC
        `;
        params = [userId];
      } else if (userRole === 'sous_directeur') {
        // Sous-directeur voit les demandes de sa direction ET de sa sous-direction
        query = `
          SELECT d.*, u.name as user_name, u.email as user_email, 
                 dir.name as direction_name, sd.name as sous_direction_name, s.name as service_name, a.name as assigned_name,
                 u.name as requester
          FROM demandes d
          LEFT JOIN users u ON d.user_id = u.id
          LEFT JOIN directions dir ON d.direction_id = dir.id
          LEFT JOIN sous_directions sd ON d.sous_direction_id = sd.id
          LEFT JOIN services s ON d.service_id = s.id
          LEFT JOIN users a ON d.assigned_to = a.id
          WHERE d.direction_id = (SELECT direction_id FROM users WHERE id = $1)
            AND (d.sous_direction_id IS NULL OR d.sous_direction_id = (SELECT sous_direction_id FROM users WHERE id = $1))
          ORDER BY d.submission_date DESC
        `;
        params = [userId];
      } else if (userRole === 'chef_service') {
        // Chef de service voit les demandes de sa direction, sous-direction ET service
        query = `
          SELECT d.*, u.name as user_name, u.email as user_email, 
                 dir.name as direction_name, sd.name as sous_direction_name, s.name as service_name, a.name as assigned_name,
                 u.name as requester
          FROM demandes d
          LEFT JOIN users u ON d.user_id = u.id
          LEFT JOIN directions dir ON d.direction_id = dir.id
          LEFT JOIN sous_directions sd ON d.sous_direction_id = sd.id
          LEFT JOIN services s ON d.service_id = s.id
          LEFT JOIN users a ON d.assigned_to = a.id
          WHERE d.direction_id = (SELECT direction_id FROM users WHERE id = $1)
            AND (d.sous_direction_id IS NULL OR d.sous_direction_id = (SELECT sous_direction_id FROM users WHERE id = $1))
            AND (d.service_id IS NULL OR d.service_id = (SELECT service_id FROM users WHERE id = $1))
          ORDER BY d.submission_date DESC
        `;
        params = [userId];
      } else {
        // Utilisateurs normaux voient seulement leurs demandes ou celles qui leur sont assignées
        query = `
          SELECT d.*, u.name as user_name, u.email as user_email, 
                 dir.name as direction_name, sd.name as sous_direction_name, s.name as service_name, a.name as assigned_name,
                 u.name as requester
          FROM demandes d
          LEFT JOIN users u ON d.user_id = u.id
          LEFT JOIN directions dir ON d.direction_id = dir.id
          LEFT JOIN sous_directions sd ON d.sous_direction_id = sd.id
          LEFT JOIN services s ON d.service_id = s.id
          LEFT JOIN users a ON d.assigned_to = a.id
          WHERE d.user_id = $1 OR d.assigned_to = $1
          ORDER BY d.submission_date DESC
        `;
        params = [userId];
      }
      
      // SQL query execution
      const result = await pool.query(query, params);
      
      res.json(result.rows);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Obtenir une demande par ID
  getDemandeById: async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const userRole = req.user.role;
      
      let query;
      let params = [id];
      
      if (userRole === 'superadmin') {
        // SuperAdmin peut voir toutes les demandes
        query = `
          SELECT d.*, u.name as user_name, u.email as user_email, 
                 dir.name as direction_name, sd.name as sous_direction_name, s.name as service_name, a.name as assigned_name
          FROM demandes d
          LEFT JOIN users u ON d.user_id = u.id
          LEFT JOIN directions dir ON d.direction_id = dir.id
          LEFT JOIN sous_directions sd ON d.sous_direction_id = sd.id
          LEFT JOIN services s ON d.service_id = s.id
          LEFT JOIN users a ON d.assigned_to = a.id
          WHERE d.id = $1
        `;
      } else if (userRole === 'directeur') {
        // Directeur peut voir les demandes de sa direction
        query = `
          SELECT d.*, u.name as user_name, u.email as user_email, 
                 dir.name as direction_name, sd.name as sous_direction_name, s.name as service_name, a.name as assigned_name
          FROM demandes d
          LEFT JOIN users u ON d.user_id = u.id
          LEFT JOIN directions dir ON d.direction_id = dir.id
          LEFT JOIN sous_directions sd ON d.sous_direction_id = sd.id
          LEFT JOIN services s ON d.service_id = s.id
          LEFT JOIN users a ON d.assigned_to = a.id
          WHERE d.id = $1 AND d.direction_id = (SELECT direction_id FROM users WHERE id = $2)
        `;
        params = [id, userId];
      } else if (userRole === 'sous_directeur') {
        // Sous-directeur peut voir les demandes de sa sous-direction
        query = `
          SELECT d.*, u.name as user_name, u.email as user_email, 
                 dir.name as direction_name, sd.name as sous_direction_name, s.name as service_name, a.name as assigned_name
          FROM demandes d
          LEFT JOIN users u ON d.user_id = u.id
          LEFT JOIN directions dir ON d.direction_id = dir.id
          LEFT JOIN sous_directions sd ON d.sous_direction_id = sd.id
          LEFT JOIN services s ON d.service_id = s.id
          LEFT JOIN users a ON d.assigned_to = a.id
          WHERE d.id = $1 AND d.sous_direction_id = (SELECT sous_direction_id FROM users WHERE id = $2)
        `;
        params = [id, userId];
      } else {
        // Utilisateurs normaux peuvent voir seulement leurs demandes ou celles qui leur sont assignées
        query = `
          SELECT d.*, u.name as user_name, u.email as user_email, 
                 dir.name as direction_name, sd.name as sous_direction_name, s.name as service_name, a.name as assigned_name
          FROM demandes d
          LEFT JOIN users u ON d.user_id = u.id
          LEFT JOIN directions dir ON d.direction_id = dir.id
          LEFT JOIN sous_directions sd ON d.sous_direction_id = sd.id
          LEFT JOIN services s ON d.service_id = s.id
          LEFT JOIN users a ON d.assigned_to = a.id
          WHERE d.id = $1 AND (d.user_id = $2 OR d.assigned_to = $2)
        `;
        params = [id, userId];
      }
      
      const result = await pool.query(query, params);
      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Demande non trouvée ou accès non autorisé' });
      }
      
      res.json(result.rows[0]);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Mettre à jour une demande
  updateDemande: async (req, res) => {
    try {
      const { id } = req.params;
      const { subject, description, status, priority, direction_id, sous_direction_id, service_id, assigned_to, related_task_id } = req.body;
      const userId = req.user.id;
      const userRole = req.user.role;
      
      // Vérifier d'abord si l'utilisateur a le droit de modifier cette demande
      let checkQuery;
      let checkParams = [id];
      
      if (userRole === 'superadmin') {
        // SuperAdmin peut modifier toutes les demandes
        checkQuery = 'SELECT * FROM demandes WHERE id = $1';
      } else if (userRole === 'directeur') {
        // Directeur peut modifier les demandes de sa direction
        checkQuery = 'SELECT * FROM demandes WHERE id = $1 AND direction_id = (SELECT direction_id FROM users WHERE id = $2)';
        checkParams = [id, userId];
      } else if (userRole === 'sous_directeur') {
        // Sous-directeur peut modifier les demandes de sa sous-direction
        checkQuery = 'SELECT * FROM demandes WHERE id = $1 AND sous_direction_id = (SELECT sous_direction_id FROM users WHERE id = $2)';
        checkParams = [id, userId];
      } else {
        // Utilisateurs normaux peuvent modifier seulement leurs demandes ou celles qui leur sont assignées
        checkQuery = 'SELECT * FROM demandes WHERE id = $1 AND (user_id = $2 OR assigned_to = $2)';
        checkParams = [id, userId];
      }
      
      const checkResult = await pool.query(checkQuery, checkParams);
      if (checkResult.rows.length === 0) {
        return res.status(404).json({ message: 'Demande non trouvée ou accès non autorisé' });
      }
      
      const result = await pool.query(
        'UPDATE demandes SET subject = $1, description = $2, status = $3, priority = $4, direction_id = $5, sous_direction_id = $6, service_id = $7, assigned_to = $8, related_task_id = $9, last_update = CURRENT_TIMESTAMP WHERE id = $10 RETURNING *',
        [subject, description, status, priority, direction_id, sous_direction_id, service_id, assigned_to, related_task_id, id]
      );
      
      // Émettre un événement WebSocket pour notifier la mise à jour de demande
      const io = getIO();
      if (io) {
        io.emit('demande-updated', {
          type: 'demande-updated',
          demande: result.rows[0]
        });
      }
      
      res.json(result.rows[0]);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Supprimer une demande
  deleteDemande: async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const userRole = req.user.role;
      
      let query;
      let params = [id];
      
      if (userRole === 'superadmin') {
        // SuperAdmin peut supprimer toutes les demandes
        query = 'DELETE FROM demandes WHERE id = $1 RETURNING *';
      } else if (userRole === 'directeur') {
        // Directeur peut supprimer les demandes de sa direction
        query = 'DELETE FROM demandes WHERE id = $1 AND direction_id = (SELECT direction_id FROM users WHERE id = $2) RETURNING *';
        params = [id, userId];
      } else if (userRole === 'sous_directeur') {
        // Sous-directeur peut supprimer les demandes de sa sous-direction
        query = 'DELETE FROM demandes WHERE id = $1 AND sous_direction_id = (SELECT sous_direction_id FROM users WHERE id = $2) RETURNING *';
        params = [id, userId];
      } else {
        // Utilisateurs normaux peuvent supprimer seulement leurs propres demandes
        query = 'DELETE FROM demandes WHERE id = $1 AND user_id = $2 RETURNING *';
        params = [id, userId];
      }
      
      const result = await pool.query(query, params);
      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Demande non trouvée ou accès non autorisé' });
      }
      res.json({ message: 'Demande supprimée avec succès' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Obtenir les demandes d'un utilisateur
  getUserDemandes: async (req, res) => {
    try {
      const { user_id } = req.params;
      const currentUserId = req.user.id;
      const userRole = req.user.role;
      
      // Vérifier si l'utilisateur peut accéder aux demandes de cet utilisateur
      let canAccess = false;
      if (userRole === 'superadmin') {
        canAccess = true;
      } else if (userRole === 'directeur') {
        // Directeur peut voir les demandes des utilisateurs de sa direction
        const directionCheck = await pool.query(
          'SELECT 1 FROM users WHERE id = $1 AND direction_id = (SELECT direction_id FROM users WHERE id = $2)',
          [user_id, currentUserId]
        );
        canAccess = directionCheck.rows.length > 0;
      } else if (userRole === 'sous_directeur') {
        // Sous-directeur peut voir les demandes des utilisateurs de sa sous-direction
        const sousDirectionCheck = await pool.query(
          'SELECT 1 FROM users WHERE id = $1 AND sous_direction_id = (SELECT sous_direction_id FROM users WHERE id = $2)',
          [user_id, currentUserId]
        );
        canAccess = sousDirectionCheck.rows.length > 0;
      } else if (parseInt(user_id) === currentUserId) {
        canAccess = true;
      }
      
      if (!canAccess) {
        return res.status(403).json({ message: 'Accès non autorisé aux demandes de cet utilisateur' });
      }
      
      const result = await pool.query(`
        SELECT d.*, dir.name as direction_name, sd.name as sous_direction_name, s.name as service_name, a.name as assigned_name
        FROM demandes d
        LEFT JOIN directions dir ON d.direction_id = dir.id
        LEFT JOIN sous_directions sd ON d.sous_direction_id = sd.id
        LEFT JOIN services s ON d.service_id = s.id
        LEFT JOIN users a ON d.assigned_to = a.id
        WHERE d.user_id = $1 
        ORDER BY d.submission_date DESC
      `, [user_id]);
      res.json(result.rows);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Ajouter un commentaire à une demande
  addComment: async (req, res) => {
    try {
      const { demande_id } = req.params;
      const { comment } = req.body;
      const userId = req.user.id;
      const userRole = req.user.role;
      
      // Vérifier si l'utilisateur a accès à cette demande
      let checkQuery;
      let checkParams = [demande_id];
      
      if (userRole === 'directeur') {
        checkQuery = 'SELECT * FROM demandes WHERE id = $1';
      } else {
        checkQuery = 'SELECT * FROM demandes WHERE id = $1 AND (user_id = $2 OR assigned_to = $2)';
        checkParams = [demande_id, userId];
      }
      
      const checkResult = await pool.query(checkQuery, checkParams);
      if (checkResult.rows.length === 0) {
        return res.status(404).json({ message: 'Demande non trouvée ou accès non autorisé' });
      }
      
      const result = await pool.query(
        'INSERT INTO demande_comments (demande_id, user_id, comment) VALUES ($1, $2, $3) RETURNING *',
        [demande_id, userId, comment]
      );
      res.status(201).json(result.rows[0]);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Obtenir les commentaires d'une demande
  getComments: async (req, res) => {
    try {
      const { demande_id } = req.params;
      const result = await pool.query(`
        SELECT dc.*, u.name as user_name
        FROM demande_comments dc
        LEFT JOIN users u ON dc.user_id = u.id
        WHERE dc.demande_id = $1
        ORDER BY dc.created_at ASC
      `, [demande_id]);
      res.json(result.rows);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Ajouter une pièce jointe
  addAttachment: async (req, res) => {
    try {
      const { demande_id } = req.params;
      const file = req.file;
      const userId = req.user.id;
      const userRole = req.user.role;
      
      if (!file) {
        return res.status(400).json({ error: 'Aucun fichier fourni' });
      }
      
      // Vérifier si l'utilisateur a accès à cette demande
      let checkQuery;
      let checkParams = [demande_id];
      
      if (userRole === 'directeur') {
        checkQuery = 'SELECT * FROM demandes WHERE id = $1';
      } else {
        checkQuery = 'SELECT * FROM demandes WHERE id = $1 AND (user_id = $2 OR assigned_to = $2)';
        checkParams = [demande_id, userId];
      }
      
      const checkResult = await pool.query(checkQuery, checkParams);
      if (checkResult.rows.length === 0) {
        return res.status(404).json({ message: 'Demande non trouvée ou accès non autorisé' });
      }

      const result = await pool.query(
        'INSERT INTO demande_attachments (demande_id, file_name, file_path, file_type, file_size, uploaded_by) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
        [demande_id, file.originalname, file.path, file.mimetype, file.size, userId]
      );
      
      // Retourner les informations du fichier avec l'ID généré
      const attachment = result.rows[0];
      res.status(201).json({
        ...attachment,
        download_url: `/api/demandes/attachments/${attachment.id}/download`
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Obtenir les pièces jointes d'une demande
  getAttachments: async (req, res) => {
    try {
      const { demande_id } = req.params;
      const result = await pool.query(`
        SELECT da.*, u.name as uploaded_by_name
        FROM demande_attachments da
        LEFT JOIN users u ON da.uploaded_by = u.id
        WHERE da.demande_id = $1
        ORDER BY da.uploaded_at DESC
      `, [demande_id]);
      res.json(result.rows);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Obtenir les demandes par service
  getDemandesByService: async (req, res) => {
    try {
      const { service_id } = req.params;
      const result = await pool.query(`
        SELECT d.*, u.name as user_name, u.email as user_email, 
               s.name as service_name, a.name as assigned_name
        FROM demandes d
        LEFT JOIN users u ON d.user_id = u.id
        LEFT JOIN services s ON d.service_id = s.id
        LEFT JOIN users a ON d.assigned_to = a.id
        WHERE d.service_id = $1
        ORDER BY d.submission_date DESC
      `, [service_id]);
      res.json(result.rows);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Assigner une demande à un utilisateur
  assignDemande: async (req, res) => {
    try {
      const { id } = req.params;
      const { assigned_to } = req.body;
      const result = await pool.query(
        'UPDATE demandes SET assigned_to = $1, last_update = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
        [assigned_to, id]
      );
      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Demande non trouvée' });
      }
      
      // Émettre un événement WebSocket pour notifier la mise à jour de demande
      const io = getIO();
      if (io) {
        io.emit('demande-updated', {
          type: 'demande-updated',
          demande: result.rows[0]
        });
      }
      
      res.json(result.rows[0]);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Télécharger une pièce jointe
  downloadAttachment: async (req, res) => {
    try {
      const { id } = req.params;
      const result = await pool.query(
        'SELECT * FROM demande_attachments WHERE id = $1',
        [id]
      );
      
      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Fichier non trouvé' });
      }
      
      const attachment = result.rows[0];
      const fs = await import('fs');
      
      // Vérifier si le fichier existe sur le disque
      if (!fs.default.existsSync(attachment.file_path)) {
        return res.status(404).json({ message: 'Fichier physique non trouvé' });
      }
      
      // Télécharger le fichier avec le nom original
      res.download(attachment.file_path, attachment.file_name, (err) => {
        if (err) {
          console.error('Erreur lors du téléchargement:', err);
          if (!res.headersSent) {
            res.status(500).json({ error: 'Erreur lors du téléchargement' });
          }
        }
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Mettre à jour une pièce jointe (pour le workflow collaboratif)
  updateAttachment: async (req, res) => {
    try {
      const { id } = req.params;
      const file = req.file;
      const updated_by = req.user?.id || parseInt(req.body.updated_by || '1');
      
      if (!file) {
        return res.status(400).json({ error: 'Aucun fichier fourni' });
      }

      // Récupérer l'ancienne pièce jointe
      const oldAttachment = await pool.query(
        'SELECT * FROM demande_attachments WHERE id = $1',
        [id]
      );
      
      if (oldAttachment.rows.length === 0) {
        return res.status(404).json({ message: 'Pièce jointe non trouvée' });
      }

      // Supprimer l'ancien fichier
      const fs = await import('fs');
      if (fs.default.existsSync(oldAttachment.rows[0].file_path)) {
        fs.default.unlinkSync(oldAttachment.rows[0].file_path);
      }

      // Mettre à jour avec le nouveau fichier
      const result = await pool.query(
        'UPDATE demande_attachments SET file_name = $1, file_path = $2, file_type = $3, file_size = $4, uploaded_by = $5, uploaded_at = CURRENT_TIMESTAMP WHERE id = $6 RETURNING *',
        [file.originalname, file.path, file.mimetype, file.size, updated_by, id]
      );
      
      const attachment = result.rows[0];
      res.json({
        ...attachment,
        download_url: `/api/demandes/attachments/${attachment.id}/download`
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Supprimer une pièce jointe
  deleteAttachment: async (req, res) => {
    try {
      const { id } = req.params;
      
      // Récupérer les informations du fichier
      const attachment = await pool.query(
        'SELECT * FROM demande_attachments WHERE id = $1',
        [id]
      );
      
      if (attachment.rows.length === 0) {
        return res.status(404).json({ message: 'Pièce jointe non trouvée' });
      }

      // Supprimer le fichier physique
      const fs = await import('fs');
      if (fs.default.existsSync(attachment.rows[0].file_path)) {
        fs.default.unlinkSync(attachment.rows[0].file_path);
      }

      // Supprimer l'enregistrement de la base de données
      await pool.query('DELETE FROM demande_attachments WHERE id = $1', [id]);
      
      res.json({ message: 'Pièce jointe supprimée avec succès' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
};

export default demandeController;