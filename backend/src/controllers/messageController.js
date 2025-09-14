import db from '../config/db.js';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Configuration Multer pour les fichiers de messages
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, join(__dirname, '../../uploads/messages'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB
  },
  fileFilter: (req, file, cb) => {
    // Autoriser tous types de fichiers pour la collaboration
    cb(null, true);
  }
});

export const uploadMessageFile = upload.single('file');

// Obtenir les messages d'une collaboration
export const getMessages = async (req, res) => {
  try {
    const { collaborationId } = req.params;
    const userId = req.user.id;
    const { page = 1, limit = 50 } = req.query;
    
    // Vérifier que l'utilisateur est membre de la collaboration
    const memberCheck = await db.query(
      'SELECT id FROM collaboration_members WHERE collaboration_id = $1 AND user_id = $2',
      [collaborationId, userId]
    );
    
    if (memberCheck.rows.length === 0) {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }
    
    const offset = (page - 1) * limit;
    
    const query = `
      SELECT m.*, u.name as sender_name, u.avatar as sender_avatar
      FROM collaboration_messages m
      JOIN users u ON m.sender_id = u.id
      WHERE m.collaboration_id = $1
      ORDER BY m.created_at DESC
      LIMIT $2 OFFSET $3
    `;
    
    const result = await db.query(query, [collaborationId, limit, offset]);
    
    // Inverser l'ordre pour avoir les messages du plus ancien au plus récent
    const messages = result.rows.reverse();
    
    res.json(messages);
  } catch (error) {
    console.error('Erreur lors de la récupération des messages:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Envoyer un message
export const sendMessage = async (req, res) => {
  try {
    const { collaborationId } = req.params;
    const { content, message_type = 'text' } = req.body;
    const senderId = req.user.id;
    
    // Vérifier que l'utilisateur est membre de la collaboration
    const memberCheck = await db.query(
      'SELECT id FROM collaboration_members WHERE collaboration_id = $1 AND user_id = $2',
      [collaborationId, senderId]
    );
    
    if (memberCheck.rows.length === 0) {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }
    
    let fileUrl = null;
    let fileName = null;
    
    // Si un fichier est uploadé
    if (req.file) {
      fileUrl = `/uploads/messages/${req.file.filename}`;
      fileName = req.file.originalname;
    }
    
    // Insérer le message
    const query = `
      INSERT INTO collaboration_messages (collaboration_id, sender_id, content, message_type, file_url, file_name)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    
    const result = await db.query(query, [
      collaborationId,
      senderId,
      content,
      message_type,
      fileUrl,
      fileName
    ]);
    
    // Obtenir les informations complètes du message avec l'expéditeur
    const messageQuery = `
      SELECT m.*, u.name as sender_name, u.avatar as sender_avatar
      FROM collaboration_messages m
      JOIN users u ON m.sender_id = u.id
      WHERE m.id = $1
    `;
    
    const messageResult = await db.query(messageQuery, [result.rows[0].id]);
    
    // Mettre à jour la date de dernière activité de la collaboration
    await db.query(
      'UPDATE collaborations SET updated_at = CURRENT_TIMESTAMP WHERE id = $1',
      [collaborationId]
    );
    
    // Émettre le nouveau message via WebSocket
    const io = req.app.get('io');
    if (io) {
      io.to(`collaboration-${collaborationId}`).emit('new-message', messageResult.rows[0]);
    }
    
    res.status(201).json(messageResult.rows[0]);
  } catch (error) {
    console.error('Erreur lors de l\'envoi du message:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Modifier un message
export const updateMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const { content } = req.body;
    const userId = req.user.id;
    
    // Vérifier que l'utilisateur est l'expéditeur du message
    const messageCheck = await db.query(
      'SELECT sender_id, collaboration_id FROM collaboration_messages WHERE id = $1',
      [messageId]
    );
    
    if (messageCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Message non trouvé' });
    }
    
    if (messageCheck.rows[0].sender_id !== userId) {
      return res.status(403).json({ error: 'Vous ne pouvez modifier que vos propres messages' });
    }
    
    // Mettre à jour le message
    const query = `
      UPDATE collaboration_messages 
      SET content = $1, updated_at = CURRENT_TIMESTAMP, is_edited = true
      WHERE id = $2
      RETURNING *
    `;
    
    const result = await db.query(query, [content, messageId]);
    
    // Obtenir les informations complètes du message
    const messageQuery = `
      SELECT m.*, u.name as sender_name, u.avatar as sender_avatar
      FROM collaboration_messages m
      JOIN users u ON m.sender_id = u.id
      WHERE m.id = $1
    `;
    
    const messageResult = await db.query(messageQuery, [messageId]);
    
    res.json(messageResult.rows[0]);
  } catch (error) {
    console.error('Erreur lors de la modification du message:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Supprimer un message
export const deleteMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user.id;
    
    // Vérifier que l'utilisateur est l'expéditeur du message ou admin de la collaboration
    const messageQuery = `
      SELECT m.sender_id, m.collaboration_id, cm.role
      FROM collaboration_messages m
      LEFT JOIN collaboration_members cm ON m.collaboration_id = cm.collaboration_id AND cm.user_id = $1
      WHERE m.id = $2
    `;
    
    const messageCheck = await db.query(messageQuery, [userId, messageId]);
    
    if (messageCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Message non trouvé' });
    }
    
    const message = messageCheck.rows[0];
    const isOwner = message.sender_id === userId;
    const isAdmin = message.role === 'directeur';
    
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }
    
    // Supprimer le message
    const result = await db.query(
      'DELETE FROM collaboration_messages WHERE id = $1 RETURNING *',
      [messageId]
    );
    
    res.json({ message: 'Message supprimé avec succès' });
  } catch (error) {
    console.error('Erreur lors de la suppression du message:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Marquer les messages comme lus
export const markMessagesAsRead = async (req, res) => {
  try {
    const { collaborationId } = req.params;
    const userId = req.user.id;
    
    // Vérifier que l'utilisateur est membre de la collaboration
    const memberCheck = await db.query(
      'SELECT id FROM collaboration_members WHERE collaboration_id = $1 AND user_id = $2',
      [collaborationId, userId]
    );
    
    if (memberCheck.rows.length === 0) {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }
    
    // Marquer tous les messages non lus comme lus
    const query = `
      INSERT INTO message_read_status (message_id, user_id)
      SELECT m.id, $1
      FROM collaboration_messages m
      WHERE m.collaboration_id = $2
        AND m.sender_id != $1
        AND NOT EXISTS (
          SELECT 1 FROM message_read_status mrs 
          WHERE mrs.message_id = m.id AND mrs.user_id = $1
        )
    `;
    
    await db.query(query, [userId, collaborationId]);
    
    res.json({ message: 'Messages marqués comme lus' });
  } catch (error) {
    console.error('Erreur lors du marquage des messages:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Obtenir le nombre de messages non lus
export const getUnreadCount = async (req, res) => {
  try {
    const { collaborationId } = req.params;
    const userId = req.user.id;
    
    // Vérifier que l'utilisateur est membre de la collaboration
    const memberCheck = await db.query(
      'SELECT id FROM collaboration_members WHERE collaboration_id = $1 AND user_id = $2',
      [collaborationId, userId]
    );
    
    if (memberCheck.rows.length === 0) {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }
    
    const query = `
      SELECT COUNT(*) as unread_count
      FROM collaboration_messages m
      WHERE m.collaboration_id = $1
        AND m.sender_id != $2
        AND NOT EXISTS (
          SELECT 1 FROM message_read_status mrs 
          WHERE mrs.message_id = m.id AND mrs.user_id = $2
        )
    `;
    
    const result = await db.query(query, [collaborationId, userId]);
    
    res.json({ unread_count: parseInt(result.rows[0].unread_count) });
  } catch (error) {
    console.error('Erreur lors du comptage des messages non lus:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};