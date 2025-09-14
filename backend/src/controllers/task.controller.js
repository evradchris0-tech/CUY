import pool from '../config/db.js';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { getIO } from '../index.js';

/**
 * Récupérer toutes les tâches selon le rôle de l'utilisateur
 */
export const getAllTasks = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;
    
    let query;
    let params = [];
    
    if (userRole === 'superadmin') {
      // SuperAdmin voit toutes les tâches
      query = `
        SELECT t.*, u.name as assigned_to_name, u.avatar as assigned_to_avatar,
               c.name as created_by_name
        FROM tasks t
        LEFT JOIN users u ON t.user_id = u.id
        LEFT JOIN users c ON t.created_by = c.id
        ORDER BY t.created_at DESC
      `;
    } else if (userRole === 'directeur') {
      // Directeur voit les tâches de sa direction
      query = `
        SELECT t.*, u.name as assigned_to_name, u.avatar as assigned_to_avatar,
               c.name as created_by_name
        FROM tasks t
        LEFT JOIN users u ON t.user_id = u.id
        LEFT JOIN users c ON t.created_by = c.id
        WHERE u.direction_id = (SELECT direction_id FROM users WHERE id = $1)
           OR c.direction_id = (SELECT direction_id FROM users WHERE id = $1)
        ORDER BY t.created_at DESC
      `;
      params = [userId];
    } else if (userRole === 'sous_directeur') {
      // Sous-directeur voit les tâches de sa sous-direction
      query = `
        SELECT t.*, u.name as assigned_to_name, u.avatar as assigned_to_avatar,
               c.name as created_by_name
        FROM tasks t
        LEFT JOIN users u ON t.user_id = u.id
        LEFT JOIN users c ON t.created_by = c.id
        WHERE u.sous_direction_id = (SELECT sous_direction_id FROM users WHERE id = $1)
           OR c.sous_direction_id = (SELECT sous_direction_id FROM users WHERE id = $1)
        ORDER BY t.created_at DESC
      `;
      params = [userId];
    } else if (userRole === 'chef_service') {
      // Chef de service voit les tâches de son service
      query = `
        SELECT t.*, u.name as assigned_to_name, u.avatar as assigned_to_avatar,
               c.name as created_by_name
        FROM tasks t
        LEFT JOIN users u ON t.user_id = u.id
        LEFT JOIN users c ON t.created_by = c.id
        WHERE u.service_id = (SELECT service_id FROM users WHERE id = $1)
           OR c.service_id = (SELECT service_id FROM users WHERE id = $1)
        ORDER BY t.created_at DESC
      `;
      params = [userId];
    } else {
      // Cadres et autres utilisateurs voient les tâches assignées + créées par eux
      query = `
        SELECT t.*, u.name as assigned_to_name, u.avatar as assigned_to_avatar,
               c.name as created_by_name
        FROM tasks t
        LEFT JOIN users u ON t.user_id = u.id
        LEFT JOIN users c ON t.created_by = c.id
        WHERE t.user_id = $1 OR t.created_by = $1
        ORDER BY t.created_at DESC
      `;
      params = [userId];
    }
    
    const result = await pool.query(query, params);

    res.status(200).json({
      tasks: result.rows
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des tâches:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la récupération des tâches.' });
  }
};

/**
 * Récupérer une tâche par son ID
 */
export const getTaskById = async (req, res) => {
  const taskId = req.params.id;
  const userId = req.user.id;
  const userRole = req.user.role;

  try {
    // Récupérer les informations de la tâche avec vérification d'accès
    let taskQuery;
    let params = [taskId];
    
    if (userRole === 'superadmin') {
      // SuperAdmin peut voir toutes les tâches
      taskQuery = `
        SELECT t.*, u.name as assigned_to_name, u.avatar as assigned_to_avatar,
               c.name as created_by_name
        FROM tasks t
        LEFT JOIN users u ON t.user_id = u.id
        LEFT JOIN users c ON t.created_by = c.id
        WHERE t.id = $1
      `;
    } else if (userRole === 'directeur') {
      // Directeur peut voir les tâches de sa direction
      taskQuery = `
        SELECT t.*, u.name as assigned_to_name, u.avatar as assigned_to_avatar,
               c.name as created_by_name
        FROM tasks t
        LEFT JOIN users u ON t.user_id = u.id
        LEFT JOIN users c ON t.created_by = c.id
        WHERE t.id = $1 AND (u.direction_id = (SELECT direction_id FROM users WHERE id = $2)
                           OR c.direction_id = (SELECT direction_id FROM users WHERE id = $2))
      `;
      params = [taskId, userId];
    } else if (userRole === 'sous_directeur') {
      // Sous-directeur peut voir les tâches de sa sous-direction
      taskQuery = `
        SELECT t.*, u.name as assigned_to_name, u.avatar as assigned_to_avatar,
               c.name as created_by_name
        FROM tasks t
        LEFT JOIN users u ON t.user_id = u.id
        LEFT JOIN users c ON t.created_by = c.id
        WHERE t.id = $1 AND (u.sous_direction_id = (SELECT sous_direction_id FROM users WHERE id = $2)
                           OR c.sous_direction_id = (SELECT sous_direction_id FROM users WHERE id = $2))
      `;
      params = [taskId, userId];
    } else if (userRole === 'chef_service') {
      // Chef de service peut voir les tâches de son service
      taskQuery = `
        SELECT t.*, u.name as assigned_to_name, u.avatar as assigned_to_avatar,
               c.name as created_by_name
        FROM tasks t
        LEFT JOIN users u ON t.user_id = u.id
        LEFT JOIN users c ON t.created_by = c.id
        WHERE t.id = $1 AND (u.service_id = (SELECT service_id FROM users WHERE id = $2)
                           OR c.service_id = (SELECT service_id FROM users WHERE id = $2))
      `;
      params = [taskId, userId];
    } else {
      // Utilisateurs normaux peuvent voir seulement leurs tâches ou celles qu'ils ont créées
      taskQuery = `
        SELECT t.*, u.name as assigned_to_name, u.avatar as assigned_to_avatar,
               c.name as created_by_name
        FROM tasks t
        LEFT JOIN users u ON t.user_id = u.id
        LEFT JOIN users c ON t.created_by = c.id
        WHERE t.id = $1 AND (t.user_id = $2 OR t.created_by = $2)
      `;
      params = [taskId, userId];
    }
    
    const taskResult = await pool.query(taskQuery, params);

    if (taskResult.rows.length === 0) {
      return res.status(404).json({ message: 'Tâche non trouvée ou accès non autorisé.' });
    }

    const task = taskResult.rows[0];

    // Récupérer les pièces jointes associées à la tâche
    const attachmentsQuery = `
      SELECT a.*, u.name as uploaded_by_name
      FROM task_attachments a
      LEFT JOIN users u ON a.uploaded_by = u.id
      WHERE a.task_id = $1
      ORDER BY a.uploaded_at DESC
    `;
    const attachmentsResult = await pool.query(attachmentsQuery, [taskId]);

    // Ajouter les pièces jointes à l'objet tâche
    task.attachments = attachmentsResult.rows;

    res.status(200).json({
      task
    });
  } catch (error) {
    console.error('Erreur lors de la récupération de la tâche:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la récupération de la tâche.' });
  }
};

/**
 * Créer une nouvelle tâche
 */
export const createTask = async (req, res) => {
  const { title, description, status, priority, progress, deadline, user_id, department, direction_id, sous_direction_id, service_id } = req.body;

  // Validation des champs obligatoires
  if (!title) {
    return res.status(400).json({ message: 'Le titre de la tâche est requis.' });
  }

  try {
    // Vérifier si l'utilisateur existe si un user_id est fourni
    if (user_id) {
      const userQuery = 'SELECT * FROM users WHERE id = $1';
      const userResult = await pool.query(userQuery, [user_id]);

      if (userResult.rows.length === 0) {
        return res.status(400).json({ message: 'L\'utilisateur spécifié n\'existe pas.' });
      }
    }

    const insertQuery = `
      INSERT INTO tasks (title, description, status, priority, progress, deadline, user_id, created_by, department, direction_id, sous_direction_id, service_id)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *
    `;
    const values = [
      title,
      description || null,
      status || 'notStarted',
      priority || 'medium',
      progress || 0,
      deadline || null,
      user_id || null,
      req.user.id, // created_by
      department || null,
      direction_id || null,
      sous_direction_id || null,
      service_id || null
    ];
    const result = await pool.query(insertQuery, values);

    // Émettre un événement WebSocket pour notifier la création de tâche
    const io = getIO();
    if (io) {
      io.emit('task-updated', {
        type: 'task-created',
        task: result.rows[0]
      });
    }

    res.status(201).json({
      message: 'Tâche créée avec succès',
      task: result.rows[0]
    });
  } catch (error) {
    console.error('Erreur lors de la création de la tâche:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la création de la tâche.' });
  }
};

/**
 * Mettre à jour une tâche
 */
export const updateTask = async (req, res) => {
  const taskId = req.params.id;
  const { title, description, status, priority, progress, deadline, user_id, department } = req.body;
  const updateFields = [];
  const values = [];
  let valueIndex = 1;

  // Construire la requête dynamiquement en fonction des champs fournis
  if (title !== undefined) {
    updateFields.push(`title = $${valueIndex}`);
    values.push(title);
    valueIndex++;
  }

  if (description !== undefined) {
    updateFields.push(`description = $${valueIndex}`);
    values.push(description);
    valueIndex++;
  }

  if (status !== undefined) {
    updateFields.push(`status = $${valueIndex}`);
    values.push(status);
    valueIndex++;
  }

  if (priority !== undefined) {
    updateFields.push(`priority = $${valueIndex}`);
    values.push(priority);
    valueIndex++;
  }

  if (progress !== undefined) {
    updateFields.push(`progress = $${valueIndex}`);
    values.push(progress);
    valueIndex++;
  }

  if (deadline !== undefined) {
    updateFields.push(`deadline = $${valueIndex}`);
    values.push(deadline);
    valueIndex++;
  }

  if (user_id !== undefined) {
    updateFields.push(`user_id = $${valueIndex}`);
    values.push(user_id === null ? null : user_id);
    valueIndex++;
  }

  if (department !== undefined) {
    updateFields.push(`department = $${valueIndex}`);
    values.push(department);
    valueIndex++;
  }

  // Si aucun champ à mettre à jour
  if (updateFields.length === 0) {
    return res.status(400).json({ message: 'Aucune donnée fournie pour la mise à jour.' });
  }

  try {
    // Vérifier si la tâche existe et si l'utilisateur a le droit de la modifier
    const checkTaskQuery = 'SELECT * FROM tasks WHERE id = $1';
    const taskResult = await pool.query(checkTaskQuery, [taskId]);

    if (taskResult.rows.length === 0) {
      return res.status(404).json({ message: 'Tâche non trouvée.' });
    }

    const task = taskResult.rows[0];
    const userId = req.user.id;
    const userRole = req.user.role;

    // Vérifier si l'utilisateur est autorisé à modifier la tâche
    if (userRole !== 'directeur' && userRole !== 'sous_directeur' && task.user_id !== userId && task.created_by !== userId) {
      return res.status(403).json({ message: 'Vous n\'avez pas les droits nécessaires pour modifier cette tâche.' });
    }

    // Vérifier si l'utilisateur existe si un user_id est fourni
    if (user_id !== undefined && user_id !== null) {
      const userQuery = 'SELECT * FROM users WHERE id = $1';
      const userResult = await pool.query(userQuery, [user_id]);

      if (userResult.rows.length === 0) {
        return res.status(400).json({ message: 'L\'utilisateur spécifié n\'existe pas.' });
      }
    }

    // Ajouter l'ID de la tâche à la fin des valeurs
    values.push(taskId);

    const updateQuery = `
      UPDATE tasks
      SET ${updateFields.join(', ')}
      WHERE id = $${valueIndex}
      RETURNING *
    `;
    const result = await pool.query(updateQuery, values);

    // Émettre un événement WebSocket pour notifier la mise à jour de tâche
    const io = getIO();
    if (io) {
      io.emit('task-updated', {
        type: 'task-updated',
        task: result.rows[0]
      });
    }

    res.status(200).json({
      message: 'Tâche mise à jour avec succès',
      task: result.rows[0]
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour de la tâche:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la mise à jour de la tâche.' });
  }
};

/**
 * Supprimer une tâche
 */
export const deleteTask = async (req, res) => {
  const taskId = req.params.id;

  try {
    // Vérifier si la tâche existe et si l'utilisateur a le droit de la modifier
    const checkTaskQuery = 'SELECT * FROM tasks WHERE id = $1';
    const taskResult = await pool.query(checkTaskQuery, [taskId]);

    if (taskResult.rows.length === 0) {
      return res.status(404).json({ message: 'Tâche non trouvée.' });
    }

    const task = taskResult.rows[0];
    const userId = req.user.id;
    const userRole = req.user.role;

    // Vérifier si l'utilisateur est autorisé à modifier la tâche
    if (userRole !== 'directeur' && userRole !== 'sous_directeur' && task.user_id !== userId && task.created_by !== userId) {
      return res.status(403).json({ message: 'Vous n\'avez pas les droits nécessaires pour modifier cette tâche.' });
    }

    // Supprimer la tâche (les pièces jointes seront supprimées automatiquement grâce à ON DELETE CASCADE)
    const deleteQuery = 'DELETE FROM tasks WHERE id = $1 RETURNING *';
    const result = await pool.query(deleteQuery, [taskId]);

    res.status(200).json({
      message: 'Tâche supprimée avec succès',
      task: result.rows[0]
    });
  } catch (error) {
    console.error('Erreur lors de la suppression de la tâche:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la suppression de la tâche.' });
  }
};

/**
 * Récupérer les tâches d'un utilisateur
 */
export const getTasksByUser = async (req, res) => {
  const userId = req.params.userId;
  const currentUserId = req.user.id;
  const userRole = req.user.role;

  try {
    // Vérifier si l'utilisateur peut accéder aux tâches de cet utilisateur
    if (userRole !== 'superadmin' && userRole !== 'directeur' && userRole !== 'sous_directeur' && userRole !== 'chef_service' && parseInt(userId) !== currentUserId) {
      return res.status(403).json({ message: 'Accès non autorisé aux tâches de cet utilisateur' });
    }
    
    // Vérifier si l'utilisateur existe
    const userQuery = 'SELECT * FROM users WHERE id = $1';
    const userResult = await pool.query(userQuery, [userId]);

    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: 'Utilisateur non trouvé.' });
    }

    const query = `
      SELECT t.*, u.name as assigned_to_name, u.avatar as assigned_to_avatar
      FROM tasks t
      LEFT JOIN users u ON t.user_id = u.id
      WHERE t.user_id = $1
      ORDER BY t.created_at DESC
    `;
    const result = await pool.query(query, [userId]);

    res.status(200).json({
      tasks: result.rows
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des tâches de l\'utilisateur:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la récupération des tâches.' });
  }
};

/**
 * Ajouter une pièce jointe à une tâche
 */
export const addTaskAttachment = async (req, res) => {
  const taskId = req.params.id;
  const uploadedBy = req.user.id;
  const userRole = req.user.role;
  const file = req.file;

  // Validation du fichier
  if (!file) {
    return res.status(400).json({ message: 'Aucun fichier fourni.' });
  }

  try {
    // Vérifier si la tâche existe et si l'utilisateur a accès
    let taskQuery;
    let params = [taskId];
    
    if (userRole === 'superadmin' || userRole === 'directeur' || userRole === 'sous_directeur' || userRole === 'chef_service') {
      taskQuery = 'SELECT * FROM tasks WHERE id = $1';
    } else {
      taskQuery = 'SELECT * FROM tasks WHERE id = $1 AND (user_id = $2 OR created_by = $2)';
      params = [taskId, uploadedBy];
    }
    
    const taskResult = await pool.query(taskQuery, params);

    if (taskResult.rows.length === 0) {
      return res.status(404).json({ message: 'Tâche non trouvée ou accès non autorisé.' });
    }

    const insertQuery = `
      INSERT INTO task_attachments (task_id, file_name, file_path, file_type, file_size, uploaded_by)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    const values = [
      taskId, 
      file.originalname, 
      file.path, 
      file.mimetype, 
      file.size, 
      uploadedBy
    ];
    const result = await pool.query(insertQuery, values);

    // Émettre un événement WebSocket pour notifier les autres utilisateurs
    const io = getIO();
    if (io) {
      io.emit('taskAttachmentAdded', {
        taskId: parseInt(taskId),
        attachment: result.rows[0]
      });
    }

    res.status(201).json({
      message: 'Pièce jointe ajoutée avec succès',
      attachment: result.rows[0]
    });
  } catch (error) {
    console.error('Erreur lors de l\'ajout de la pièce jointe:', error);
    res.status(500).json({ message: 'Erreur serveur lors de l\'ajout de la pièce jointe.' });
  }
};

/**
 * Récupérer les pièces jointes d'une tâche
 */
export const getTaskAttachments = async (req, res) => {
  const taskId = req.params.id;
  const userId = req.user.id;
  const userRole = req.user.role;

  try {
    // Vérifier si la tâche existe et si l'utilisateur a accès
    let taskQuery;
    let params = [taskId];
    
    if (userRole === 'superadmin' || userRole === 'directeur' || userRole === 'sous_directeur' || userRole === 'chef_service') {
      taskQuery = 'SELECT * FROM tasks WHERE id = $1';
    } else {
      taskQuery = 'SELECT * FROM tasks WHERE id = $1 AND (user_id = $2 OR created_by = $2)';
      params = [taskId, userId];
    }
    
    const taskResult = await pool.query(taskQuery, params);

    if (taskResult.rows.length === 0) {
      return res.status(404).json({ message: 'Tâche non trouvée ou accès non autorisé.' });
    }

    // Récupérer les attachements de la tâche
    const attachmentsQuery = 'SELECT * FROM task_attachments WHERE task_id = $1 ORDER BY created_at DESC';
    const attachmentsResult = await pool.query(attachmentsQuery, [taskId]);

    res.json(attachmentsResult.rows);
  } catch (error) {
    console.error('Erreur lors de la récupération des pièces jointes:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la récupération des pièces jointes.' });
  }
};

/**
 * Télécharger une pièce jointe de tâche
 */
export const downloadTaskAttachment = async (req, res) => {
  const attachmentId = req.params.attachmentId;
  const userId = req.user.id;
  const userRole = req.user.role;

  try {
    // Récupérer la pièce jointe avec les informations de la tâche
    const query = `
      SELECT ta.*, t.user_id, t.created_by
      FROM task_attachments ta
      JOIN tasks t ON ta.task_id = t.id
      WHERE ta.id = $1
    `;
    const result = await pool.query(query, [attachmentId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Fichier non trouvé' });
    }

    const attachment = result.rows[0];

    // Vérifier les permissions d'accès
    if (userRole !== 'superadmin' && userRole !== 'directeur' && userRole !== 'sous_directeur' && userRole !== 'chef_service') {
      if (attachment.user_id !== userId && attachment.created_by !== userId && attachment.uploaded_by !== userId) {
        return res.status(403).json({ message: 'Accès non autorisé à ce fichier' });
      }
    }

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
    console.error('Erreur lors du téléchargement de la pièce jointe:', error);
    res.status(500).json({ message: 'Erreur serveur lors du téléchargement.' });
  }
};

/**
 * Supprimer une pièce jointe
 */
export const deleteTaskAttachment = async (req, res) => {
  const attachmentId = req.params.attachmentId;

  try {
    // Vérifier si la pièce jointe existe
    const checkQuery = 'SELECT * FROM task_attachments WHERE id = $1';
    const checkResult = await pool.query(checkQuery, [attachmentId]);

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ message: 'Pièce jointe non trouvée.' });
    }

    const deleteQuery = 'DELETE FROM task_attachments WHERE id = $1 RETURNING *';
    const result = await pool.query(deleteQuery, [attachmentId]);

    res.status(200).json({
      message: 'Pièce jointe supprimée avec succès',
      attachment: result.rows[0]
    });
  } catch (error) {
    console.error('Erreur lors de la suppression de la pièce jointe:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la suppression de la pièce jointe.' });
  }
};