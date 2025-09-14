import db from '../config/db.js';

// Obtenir toutes les collaborations d'un utilisateur
export const getUserCollaborations = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const query = `
      SELECT c.*, 
             COUNT(cm.user_id) as member_count,
             t.title as task_title
      FROM collaborations c
      LEFT JOIN collaboration_members cm ON c.id = cm.collaboration_id
      LEFT JOIN tasks t ON c.task_id = t.id
      WHERE c.id IN (
        SELECT collaboration_id FROM collaboration_members WHERE user_id = $1
      )
      GROUP BY c.id, t.title
      ORDER BY c.updated_at DESC
    `;
    
    const result = await db.query(query, [userId]);
    res.json(result.rows);
  } catch (error) {
    console.error('Erreur lors de la récupération des collaborations:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Créer une nouvelle collaboration
export const createCollaboration = async (req, res) => {
  try {
    const { name, description, task_id, type, visibility, invited_users } = req.body;
    const creatorId = req.user.id;
    
    // Créer la collaboration
    const collaborationQuery = `
      INSERT INTO collaborations (name, description, task_id, type, visibility)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    
    const collaborationResult = await db.query(collaborationQuery, [name, description, task_id, type || 'group', visibility || 'public']);
    const collaboration = collaborationResult.rows[0];
    
    // Ajouter le créateur comme directeur
    const memberQuery = `
      INSERT INTO collaboration_members (collaboration_id, user_id, role)
      VALUES ($1, $2, 'directeur')
    `;
    
    await db.query(memberQuery, [collaboration.id, creatorId]);
    
    // Ajouter les utilisateurs invités s'il y en a
    if (invited_users && invited_users.length > 0) {
      for (const userId of invited_users) {
        await db.query(memberQuery.replace('directeur', 'cadre'), [collaboration.id, userId]);
      }
    }
    
    // Émettre un événement WebSocket pour notifier la création
    const io = req.app.get('io');
    if (io) {
      // Notifier tous les membres de la nouvelle collaboration
      const allMembers = [creatorId, ...(invited_users || [])];
      
      // Émettre à tous les utilisateurs connectés pour qu'ils voient la nouvelle collaboration
      io.emit('collaboration-updated', {
        type: 'created',
        collaboration: collaboration,
        members: allMembers
      });
      
      // Notifier spécifiquement chaque membre invité
      allMembers.forEach(memberId => {
        io.emit(`user-${memberId}-notification`, {
          type: 'collaboration-invitation',
          collaboration: collaboration,
          message: `Vous avez été invité à rejoindre la collaboration "${name}"`
        });
      });
    }
    
    res.status(201).json(collaboration);
  } catch (error) {
    console.error('Erreur lors de la création de la collaboration:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Obtenir les détails d'une collaboration
export const getCollaborationDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    // Vérifier que l'utilisateur est membre
    const memberCheck = await db.query(
      'SELECT role FROM collaboration_members WHERE collaboration_id = $1 AND user_id = $2',
      [id, userId]
    );
    
    if (memberCheck.rows.length === 0) {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }
    
    // Obtenir les détails de la collaboration
    const collaborationQuery = `
      SELECT c.*, t.title as task_title
      FROM collaborations c
      LEFT JOIN tasks t ON c.task_id = t.id
      WHERE c.id = $1
    `;
    
    const collaborationResult = await db.query(collaborationQuery, [id]);
    
    if (collaborationResult.rows.length === 0) {
      return res.status(404).json({ error: 'Collaboration non trouvée' });
    }
    
    // Obtenir les membres
    const membersQuery = `
      SELECT u.id, u.name, u.email, u.avatar, cm.role, cm.created_at as joined_at
      FROM collaboration_members cm
      JOIN users u ON cm.user_id = u.id
      WHERE cm.collaboration_id = $1
      ORDER BY cm.created_at ASC
    `;
    
    const membersResult = await db.query(membersQuery, [id]);
    
    const collaboration = {
      ...collaborationResult.rows[0],
      members: membersResult.rows,
      user_role: memberCheck.rows[0].role
    };
    
    res.json(collaboration);
  } catch (error) {
    console.error('Erreur lors de la récupération des détails:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Ajouter un membre à une collaboration
export const addMember = async (req, res) => {
  try {
    const { id } = req.params;
    const { user_id, role = 'member' } = req.body;
    const currentUserId = req.user.id;
    
    // Vérifier que l'utilisateur actuel est directeur
    const directeurCheck = await db.query(
      'SELECT role FROM collaboration_members WHERE collaboration_id = $1 AND user_id = $2',
      [id, currentUserId]
    );
    
    if (directeurCheck.rows.length === 0 || directeurCheck.rows[0].role !== 'directeur') {
      return res.status(403).json({ error: 'Seuls les directeurs peuvent ajouter des membres' });
    }
    
    // Vérifier que l'utilisateur n'est pas déjà membre
    const existingMember = await db.query(
      'SELECT id FROM collaboration_members WHERE collaboration_id = $1 AND user_id = $2',
      [id, user_id]
    );
    
    if (existingMember.rows.length > 0) {
      return res.status(400).json({ error: 'L\'utilisateur est déjà membre' });
    }
    
    // Ajouter le membre
    const query = `
      INSERT INTO collaboration_members (collaboration_id, user_id, role)
      VALUES ($1, $2, $3)
      RETURNING *
    `;
    
    const result = await db.query(query, [id, user_id, role]);
    
    // Obtenir les informations de l'utilisateur ajouté
    const userQuery = `
      SELECT u.id, u.name, u.email, u.avatar, cm.role, cm.created_at as joined_at
      FROM collaboration_members cm
      JOIN users u ON cm.user_id = u.id
      WHERE cm.collaboration_id = $1 AND cm.user_id = $2
    `;
    
    const userResult = await db.query(userQuery, [id, user_id]);
    
    // Émettre un événement WebSocket pour notifier l'ajout du membre
    const io = req.app.get('io');
    if (io) {
      // Notifier tous les membres de la collaboration
      io.to(`collaboration-${id}`).emit('collaboration-updated', {
        type: 'member-added',
        collaborationId: id,
        member: userResult.rows[0]
      });
    }
    
    res.status(201).json(userResult.rows[0]);
  } catch (error) {
    console.error('Erreur lors de l\'ajout du membre:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Retirer un membre d'une collaboration
export const removeMember = async (req, res) => {
  try {
    const { id, userId } = req.params;
    const currentUserId = req.user.id;
    
    // Vérifier que l'utilisateur actuel est directeur ou se retire lui-même
    const directeurCheck = await db.query(
      'SELECT role FROM collaboration_members WHERE collaboration_id = $1 AND user_id = $2',
      [id, currentUserId]
    );
    
    const isDirecteur = directeurCheck.rows.length > 0 && directeurCheck.rows[0].role === 'directeur';
    const isSelf = currentUserId === parseInt(userId);
    
    if (!isDirecteur && !isSelf) {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }
    
    // Empêcher la suppression du dernier directeur
    if (isDirecteur && currentUserId === parseInt(userId)) {
      const directeurCount = await db.query(
        'SELECT COUNT(*) FROM collaboration_members WHERE collaboration_id = $1 AND role = \'directeur\'',
        [id]
      );
      
      if (parseInt(directeurCount.rows[0].count) === 1) {
        return res.status(400).json({ error: 'Impossible de retirer le dernier directeur' });
      }
    }
    
    // Retirer le membre
    const result = await db.query(
      'DELETE FROM collaboration_members WHERE collaboration_id = $1 AND user_id = $2 RETURNING *',
      [id, userId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Membre non trouvé' });
    }
    
    res.json({ message: 'Membre retiré avec succès' });
  } catch (error) {
    console.error('Erreur lors de la suppression du membre:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Modifier le rôle d'un membre
export const updateMemberRole = async (req, res) => {
  try {
    const { id, userId } = req.params;
    const { role } = req.body;
    const currentUserId = req.user.id;
    
    // Vérifier que l'utilisateur actuel est directeur
    const directeurCheck = await db.query(
      'SELECT role FROM collaboration_members WHERE collaboration_id = $1 AND user_id = $2',
      [id, currentUserId]
    );
    
    if (directeurCheck.rows.length === 0 || directeurCheck.rows[0].role !== 'directeur') {
      return res.status(403).json({ error: 'Seuls les directeurs peuvent modifier les rôles' });
    }
    
    // Empêcher la modification du rôle du dernier directeur
    if (role !== 'directeur') {
      const targetMember = await db.query(
        'SELECT role FROM collaboration_members WHERE collaboration_id = $1 AND user_id = $2',
        [id, userId]
      );
      
      if (targetMember.rows.length > 0 && targetMember.rows[0].role === 'directeur') {
        const directeurCount = await db.query(
          'SELECT COUNT(*) FROM collaboration_members WHERE collaboration_id = $1 AND role = \'directeur\'',
          [id]
        );
        
        if (parseInt(directeurCount.rows[0].count) === 1) {
          return res.status(400).json({ error: 'Impossible de modifier le rôle du dernier directeur' });
        }
      }
    }
    
    // Modifier le rôle
    const result = await db.query(
      'UPDATE collaboration_members SET role = $1 WHERE collaboration_id = $2 AND user_id = $3 RETURNING *',
      [role, id, userId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Membre non trouvé' });
    }
    
    res.json({ message: 'Rôle mis à jour avec succès' });
  } catch (error) {
    console.error('Erreur lors de la modification du rôle:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Supprimer une collaboration
export const deleteCollaboration = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    // Vérifier que l'utilisateur est directeur
    const directeurCheck = await db.query(
      'SELECT role FROM collaboration_members WHERE collaboration_id = $1 AND user_id = $2',
      [id, userId]
    );
    
    if (directeurCheck.rows.length === 0 || directeurCheck.rows[0].role !== 'directeur') {
      return res.status(403).json({ error: 'Seuls les directeurs peuvent supprimer la collaboration' });
    }
    
    // Supprimer la collaboration (cascade supprimera les membres et messages)
    const result = await db.query(
      'DELETE FROM collaborations WHERE id = $1 RETURNING *',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Collaboration non trouvée' });
    }
    
    res.json({ message: 'Collaboration supprimée avec succès' });
  } catch (error) {
    console.error('Erreur lors de la suppression:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};