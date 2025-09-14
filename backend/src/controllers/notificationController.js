import db from '../config/db.js';

// Obtenir toutes les notifications d'un utilisateur
const getUserNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const offset = (page - 1) * limit;

    const query = `
      SELECT * FROM notifications 
      WHERE user_id = $1 
      ORDER BY created_at DESC 
      LIMIT $2 OFFSET $3
    `;
    
    const result = await db.query(query, [userId, limit, offset]);
    res.json(result.rows);
  } catch (error) {
    console.error('Erreur lors de la récupération des notifications:', error);
    res.status(500).json({ error: 'Erreur serveur lors de la récupération des notifications' });
  }
};

// Obtenir le nombre de notifications non lues
const getUnreadCount = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const query = `
      SELECT COUNT(*) as count 
      FROM notifications 
      WHERE user_id = $1 AND status = 'unread'
    `;
    
    const result = await db.query(query, [userId]);
    res.json({ count: parseInt(result.rows[0].count) });
  } catch (error) {
    console.error('Erreur lors du comptage des notifications non lues:', error);
    res.status(500).json({ error: 'Erreur serveur lors du comptage des notifications' });
  }
};

// Marquer une notification comme lue
const markAsRead = async (req, res) => {
  try {
    const { notificationId } = req.params;
    const userId = req.user.id;
    
    const query = `
      UPDATE notifications 
      SET status = 'read' 
      WHERE id = $1 AND user_id = $2
      RETURNING *
    `;
    
    const result = await db.query(query, [notificationId, userId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Notification non trouvée' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erreur lors du marquage de la notification:', error);
    res.status(500).json({ error: 'Erreur serveur lors du marquage de la notification' });
  }
};

// Marquer toutes les notifications comme lues
const markAllAsRead = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const query = `
      UPDATE notifications 
      SET status = 'read' 
      WHERE user_id = $1 AND status = 'unread'
      RETURNING *
    `;
    
    const result = await db.query(query, [userId]);
    res.json({ message: 'Toutes les notifications ont été marquées comme lues', count: result.rows.length });
  } catch (error) {
    console.error('Erreur lors du marquage de toutes les notifications:', error);
    res.status(500).json({ error: 'Erreur serveur lors du marquage des notifications' });
  }
};

// Supprimer une notification
const deleteNotification = async (req, res) => {
  try {
    const { notificationId } = req.params;
    const userId = req.user.id;
    
    const query = `
      DELETE FROM notifications 
      WHERE id = $1 AND user_id = $2
      RETURNING *
    `;
    
    const result = await db.query(query, [notificationId, userId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Notification non trouvée' });
    }
    
    res.json({ message: 'Notification supprimée avec succès' });
  } catch (error) {
    console.error('Erreur lors de la suppression de la notification:', error);
    res.status(500).json({ error: 'Erreur serveur lors de la suppression de la notification' });
  }
};

// Créer une nouvelle notification
const createNotification = async (req, res) => {
  try {
    const { title, message, type, user_id, related_id, related_type } = req.body;
    
    if (!title || !message || !type || !user_id) {
      return res.status(400).json({ error: 'Titre, message, type et user_id sont requis' });
    }
    
    const query = `
      INSERT INTO notifications (title, message, type, user_id, related_id, related_type, status, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, 'unread', CURRENT_TIMESTAMP)
      RETURNING *
    `;
    
    const result = await db.query(query, [title, message, type, user_id, related_id, related_type]);
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erreur lors de la création de la notification:', error);
    res.status(500).json({ error: 'Erreur serveur lors de la création de la notification' });
  }
};

// Obtenir les notifications par type
const getNotificationsByType = async (req, res) => {
  try {
    const { type } = req.params;
    const userId = req.user.id;
    
    const query = `
      SELECT * FROM notifications 
      WHERE user_id = $1 AND type = $2 
      ORDER BY created_at DESC
    `;
    
    const result = await db.query(query, [userId, type]);
    res.json(result.rows);
  } catch (error) {
    console.error('Erreur lors de la récupération des notifications par type:', error);
    res.status(500).json({ error: 'Erreur serveur lors de la récupération des notifications' });
  }
};

// Obtenir les notifications non lues
const getUnreadNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const query = `
      SELECT * FROM notifications 
      WHERE user_id = $1 AND status = 'unread' 
      ORDER BY created_at DESC
    `;
    
    const result = await db.query(query, [userId]);
    res.json(result.rows);
  } catch (error) {
    console.error('Erreur lors de la récupération des notifications non lues:', error);
    res.status(500).json({ error: 'Erreur serveur lors de la récupération des notifications' });
  }
};

// Fonction utilitaire pour créer des notifications automatiques
const createAutoNotification = async (title, message, type, userId, relatedId = null, relatedType = null) => {
  try {
    const query = `
      INSERT INTO notifications (title, message, type, user_id, related_id, related_type, status, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, 'unread', CURRENT_TIMESTAMP)
      RETURNING *
    `;
    
    const result = await db.query(query, [title, message, type, userId, relatedId, relatedType]);
    return result.rows[0];
  } catch (error) {
    console.error('Erreur lors de la création de la notification automatique:', error);
    throw error;
  }
};

export {
    getUserNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    createNotification,
    getNotificationsByType,
    getUnreadNotifications,
    createAutoNotification
};

export default {
    getUserNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    createNotification,
    getNotificationsByType,
    getUnreadNotifications,
    createAutoNotification
};