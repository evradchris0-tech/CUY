import pool from '../config/db.js';

/**
 * Récupérer tous les utilisateurs
 */
export const getAllUsers = async (req, res) => {
  try {
    const userRole = req.user.role;
    const userId = req.user.id;
    
    let query;
    let queryParams = [];
    
    if (userRole === 'superadmin') {
      // SuperAdmin peut voir tous les utilisateurs
      query = `
        SELECT u.id, u.name, u.email, u.role, u.direction_id, u.sous_direction_id, u.service_id, u.avatar, u.created_at, u.updated_at,
               d.name as direction_name, sd.name as sous_direction_name, s.name as service_name
        FROM users u
        LEFT JOIN directions d ON u.direction_id = d.id
        LEFT JOIN sous_directions sd ON u.sous_direction_id = sd.id
        LEFT JOIN services s ON u.service_id = s.id
        ORDER BY u.name ASC
      `;
    } else if (userRole === 'directeur') {
      // Directeur peut voir tous les utilisateurs de sa direction ET ses subordonnés directs via managed_by
      query = `
        WITH RECURSIVE user_hierarchy AS (
          -- Le directeur lui-même
          SELECT u.id, u.name, u.email, u.role, u.direction_id, u.sous_direction_id, u.service_id, u.avatar, u.created_at, u.updated_at, u.managed_by,
                 d.name as direction_name, sd.name as sous_direction_name, s.name as service_name
          FROM users u
          LEFT JOIN directions d ON u.direction_id = d.id
          LEFT JOIN sous_directions sd ON u.sous_direction_id = sd.id
          LEFT JOIN services s ON u.service_id = s.id
          WHERE u.id = $1
          
          UNION ALL
          
          -- Tous les utilisateurs de sa direction
          SELECT u.id, u.name, u.email, u.role, u.direction_id, u.sous_direction_id, u.service_id, u.avatar, u.created_at, u.updated_at, u.managed_by,
                 d.name as direction_name, sd.name as sous_direction_name, s.name as service_name
          FROM users u
          LEFT JOIN directions d ON u.direction_id = d.id
          LEFT JOIN sous_directions sd ON u.sous_direction_id = sd.id
          LEFT JOIN services s ON u.service_id = s.id
          WHERE u.direction_id = (SELECT direction_id FROM users WHERE id = $1) AND u.id != $1
          
          UNION ALL
          
          -- Tous les subordonnés hiérarchiques (récursif via managed_by)
          SELECT u.id, u.name, u.email, u.role, u.direction_id, u.sous_direction_id, u.service_id, u.avatar, u.created_at, u.updated_at, u.managed_by,
                 d.name as direction_name, sd.name as sous_direction_name, s.name as service_name
          FROM users u
          INNER JOIN user_hierarchy uh ON u.managed_by = uh.id
          LEFT JOIN directions d ON u.direction_id = d.id
          LEFT JOIN sous_directions sd ON u.sous_direction_id = sd.id
          LEFT JOIN services s ON u.service_id = s.id
        )
        SELECT DISTINCT id, name, email, role, direction_id, sous_direction_id, service_id, avatar, created_at, updated_at,
               direction_name, sous_direction_name, service_name
        FROM user_hierarchy
        ORDER BY role, name ASC
      `;
      queryParams = [userId];
    } else if (userRole === 'sous_directeur') {
      // Sous-directeur peut voir les utilisateurs de sa sous-direction
      query = `
        SELECT u.id, u.name, u.email, u.role, u.direction_id, u.sous_direction_id, u.service_id, u.avatar, u.created_at, u.updated_at,
               d.name as direction_name, sd.name as sous_direction_name, s.name as service_name
        FROM users u
        LEFT JOIN directions d ON u.direction_id = d.id
        LEFT JOIN sous_directions sd ON u.sous_direction_id = sd.id
        LEFT JOIN services s ON u.service_id = s.id
        WHERE u.sous_direction_id = (SELECT sous_direction_id FROM users WHERE id = $1)
        ORDER BY u.name ASC
      `;
      queryParams = [userId];
    } else {
      // Les autres utilisateurs ne voient que les utilisateurs de leur service
      query = `
        SELECT u.id, u.name, u.email, u.role, u.direction_id, u.sous_direction_id, u.service_id, u.avatar, u.created_at, u.updated_at,
               d.name as direction_name, sd.name as sous_direction_name, s.name as service_name
        FROM users u
        LEFT JOIN directions d ON u.direction_id = d.id
        LEFT JOIN sous_directions sd ON u.sous_direction_id = sd.id
        LEFT JOIN services s ON u.service_id = s.id
        WHERE u.service_id = (SELECT service_id FROM users WHERE id = $1)
        ORDER BY u.name ASC
      `;
      queryParams = [userId];
    }
    
    const result = await pool.query(query, queryParams);

    res.status(200).json({
      users: result.rows
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des utilisateurs:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la récupération des utilisateurs.' });
  }
};

/**
 * Récupérer un utilisateur par son ID
 */
export const getUserById = async (req, res) => {
  const targetUserId = req.params.id;
  const currentUserId = req.user.id;
  const userRole = req.user.role;

  try {
    let query;
    let queryParams;
    
    if (userRole === 'superadmin') {
      // SuperAdmin peut voir n'importe quel utilisateur
      query = `
        SELECT u.id, u.name, u.email, u.role, u.direction_id, u.sous_direction_id, u.service_id, u.avatar, u.created_at, u.updated_at,
               d.name as direction_name, sd.name as sous_direction_name, s.name as service_name
        FROM users u
        LEFT JOIN directions d ON u.direction_id = d.id
        LEFT JOIN sous_directions sd ON u.sous_direction_id = sd.id
        LEFT JOIN services s ON u.service_id = s.id
        WHERE u.id = $1
      `;
      queryParams = [targetUserId];
    } else if (userRole === 'directeur') {
      // Directeur peut voir tous les utilisateurs de sa direction ET ses subordonnés hiérarchiques
      query = `
        WITH RECURSIVE user_hierarchy AS (
          -- Le directeur lui-même
          SELECT u.id
          FROM users u
          WHERE u.id = $2
          
          UNION ALL
          
          -- Tous les utilisateurs de sa direction
          SELECT u.id
          FROM users u
          WHERE u.direction_id = (SELECT direction_id FROM users WHERE id = $2)
          
          UNION ALL
          
          -- Tous les subordonnés hiérarchiques (récursif via managed_by)
          SELECT u.id
          FROM users u
          INNER JOIN user_hierarchy uh ON u.managed_by = uh.id
        )
        SELECT u.id, u.name, u.email, u.role, u.direction_id, u.sous_direction_id, u.service_id, u.avatar, u.created_at, u.updated_at,
               d.name as direction_name, sd.name as sous_direction_name, s.name as service_name
        FROM users u
        LEFT JOIN directions d ON u.direction_id = d.id
        LEFT JOIN sous_directions sd ON u.sous_direction_id = sd.id
        LEFT JOIN services s ON u.service_id = s.id
        WHERE u.id = $1 AND u.id IN (SELECT id FROM user_hierarchy)
      `;
      queryParams = [targetUserId, currentUserId];
    } else {
      // Les autres utilisateurs ne peuvent voir que leur propre profil ou les utilisateurs de leur service/sous-direction
      query = `
        SELECT u.id, u.name, u.email, u.role, u.direction_id, u.sous_direction_id, u.service_id, u.avatar, u.created_at, u.updated_at,
               d.name as direction_name, sd.name as sous_direction_name, s.name as service_name
        FROM users u
        LEFT JOIN directions d ON u.direction_id = d.id
        LEFT JOIN sous_directions sd ON u.sous_direction_id = sd.id
        LEFT JOIN services s ON u.service_id = s.id
        WHERE u.id = $1 AND (
          u.id = $2 OR 
          u.service_id = (SELECT service_id FROM users WHERE id = $2) OR
          u.sous_direction_id = (SELECT sous_direction_id FROM users WHERE id = $2)
        )
      `;
      queryParams = [targetUserId, currentUserId];
    }
    
    const result = await pool.query(query, queryParams);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Utilisateur non trouvé ou accès non autorisé.' });
    }

    res.status(200).json({
      user: result.rows[0]
    });
  } catch (error) {
    console.error('Erreur lors de la récupération de l\'utilisateur:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la récupération de l\'utilisateur.' });
  }
};

/**
 * Créer un nouvel utilisateur
 */
export const createUser = async (req, res) => {
  const { name, email, password, role, direction_id, sous_direction_id, service_id, managed_by, avatar } = req.body;

  // Validation des champs obligatoires
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Le nom, l\'email et le mot de passe sont requis.' });
  }

  try {
    // Vérifier si un utilisateur avec cet email existe déjà
    const checkQuery = 'SELECT * FROM users WHERE email = $1';
    const checkResult = await pool.query(checkQuery, [email]);

    if (checkResult.rows.length > 0) {
      return res.status(400).json({ message: 'Un utilisateur avec cet email existe déjà.' });
    }

    // Vérifier si la direction existe si un direction_id est fourni
    if (direction_id) {
      const directionQuery = 'SELECT * FROM directions WHERE id = $1';
      const directionResult = await pool.query(directionQuery, [direction_id]);

      if (directionResult.rows.length === 0) {
        return res.status(400).json({ message: 'La direction spécifiée n\'existe pas.' });
      }
    }

    // Vérifier si la sous-direction existe si un sous_direction_id est fourni
    if (sous_direction_id) {
      const sousDirectionQuery = 'SELECT * FROM sous_directions WHERE id = $1';
      const sousDirectionResult = await pool.query(sousDirectionQuery, [sous_direction_id]);

      if (sousDirectionResult.rows.length === 0) {
        return res.status(400).json({ message: 'La sous-direction spécifiée n\'existe pas.' });
      }
    }

    // Vérifier si le service existe si un service_id est fourni
    if (service_id) {
      const serviceQuery = 'SELECT * FROM services WHERE id = $1';
      const serviceResult = await pool.query(serviceQuery, [service_id]);

      if (serviceResult.rows.length === 0) {
        return res.status(400).json({ message: 'Le service spécifié n\'existe pas.' });
      }
    }

    // Vérifier si le manager existe si un managed_by est fourni
    if (managed_by) {
      const managerQuery = 'SELECT * FROM users WHERE id = $1';
      const managerResult = await pool.query(managerQuery, [managed_by]);

      if (managerResult.rows.length === 0) {
        return res.status(400).json({ message: 'Le gestionnaire spécifié n\'existe pas.' });
      }
    }

    // Importer la fonction de hachage
    const { hashPassword } = await import('../utils/hash.js');
    const hashedPassword = await hashPassword(password);

    const insertQuery = `
      INSERT INTO users (name, email, password, role, direction_id, sous_direction_id, service_id, managed_by, avatar)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING id, name, email, role, direction_id, sous_direction_id, service_id, managed_by, avatar, created_at, updated_at
    `;
    const values = [name, email, hashedPassword, role || 'cadre', direction_id || null, sous_direction_id || null, service_id || null, managed_by || null, avatar || null];
    const result = await pool.query(insertQuery, values);

    res.status(201).json({
      message: 'Utilisateur créé avec succès',
      user: result.rows[0]
    });
  } catch (error) {
    console.error('Erreur lors de la création de l\'utilisateur:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la création de l\'utilisateur.' });
  }
};

/**
 * Mettre à jour un utilisateur
 */
export const updateUser = async (req, res) => {
  const targetUserId = req.params.id;
  const currentUserId = req.user.id;
  const userRole = req.user.role;
  const { name, email, role, direction_id, sous_direction_id, service_id, managed_by, avatar } = req.body;
  const updateFields = [];
  const values = [];
  let valueIndex = 1;

  // Vérification des autorisations
  if (userRole !== 'directeur' && targetUserId !== currentUserId.toString()) {
    return res.status(403).json({ message: 'Accès non autorisé. Vous ne pouvez modifier que votre propre profil.' });
  }

  // Les utilisateurs non-superadmin ne peuvent pas modifier le rôle ou l'affectation organisationnelle
    if (userRole !== 'superadmin' && (role || direction_id !== undefined || sous_direction_id !== undefined || service_id !== undefined || managed_by !== undefined)) {
      return res.status(403).json({ message: 'Seuls les superadmins peuvent modifier le rôle ou l\'affectation organisationnelle.' });
  }

  // Construire la requête dynamiquement en fonction des champs fournis
  if (name) {
    updateFields.push(`name = $${valueIndex}`);
    values.push(name);
    valueIndex++;
  }

  if (email) {
    updateFields.push(`email = $${valueIndex}`);
    values.push(email);
    valueIndex++;
  }

  if (role && userRole === 'superadmin') {
    updateFields.push(`role = $${valueIndex}`);
    values.push(role);
    valueIndex++;
  }

  if (direction_id !== undefined && userRole === 'superadmin') {
    updateFields.push(`direction_id = $${valueIndex}`);
    values.push(direction_id === null ? null : direction_id);
    valueIndex++;
  }

  if (sous_direction_id !== undefined && userRole === 'superadmin') {
    updateFields.push(`sous_direction_id = $${valueIndex}`);
    values.push(sous_direction_id === null ? null : sous_direction_id);
    valueIndex++;
  }

  if (service_id !== undefined && userRole === 'superadmin') {
    updateFields.push(`service_id = $${valueIndex}`);
    values.push(service_id === null ? null : service_id);
    valueIndex++;
  }

  if (managed_by !== undefined && userRole === 'superadmin') {
    updateFields.push(`managed_by = $${valueIndex}`);
    values.push(managed_by === null ? null : managed_by);
    valueIndex++;
  }

  if (avatar !== undefined) {
    updateFields.push(`avatar = $${valueIndex}`);
    values.push(avatar);
    valueIndex++;
  }

  // Si aucun champ à mettre à jour
  if (updateFields.length === 0) {
    return res.status(400).json({ message: 'Aucune donnée fournie pour la mise à jour.' });
  }

  try {
    // Vérifier si l'utilisateur existe
    const checkUserQuery = 'SELECT * FROM users WHERE id = $1';
    const userResult = await pool.query(checkUserQuery, [targetUserId]);

    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: 'Utilisateur non trouvé.' });
    }

    // Vérifier si le service existe si un service_id est fourni
    if (service_id && service_id !== null) {
      const serviceQuery = 'SELECT * FROM services WHERE id = $1';
      const serviceResult = await pool.query(serviceQuery, [service_id]);

      if (serviceResult.rows.length === 0) {
        return res.status(400).json({ message: 'Le service spécifié n\'existe pas.' });
      }
    }

    // Vérifier si un autre utilisateur avec cet email existe déjà
    if (email) {
      const checkEmailQuery = 'SELECT * FROM users WHERE email = $1 AND id != $2';
      const emailResult = await pool.query(checkEmailQuery, [email, targetUserId]);

      if (emailResult.rows.length > 0) {
        return res.status(400).json({ message: 'Un autre utilisateur avec cet email existe déjà.' });
      }
    }

    // Ajouter l'ID utilisateur à la fin des valeurs
    values.push(targetUserId);

    const updateQuery = `
      UPDATE users
      SET ${updateFields.join(', ')}
      WHERE id = $${valueIndex}
      RETURNING id, name, email, role, service_id, avatar, created_at, updated_at
    `;
    const result = await pool.query(updateQuery, values);

    res.status(200).json({
      message: 'Utilisateur mis à jour avec succès',
      user: result.rows[0]
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour de l\'utilisateur:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la mise à jour de l\'utilisateur.' });
  }
};

/**
 * Mettre à jour le mot de passe d'un utilisateur
 */
export const updateUserPassword = async (req, res) => {
  const targetUserId = req.params.id;
  const currentUserId = req.user.id;
  const userRole = req.user.role;
  const { currentPassword, newPassword } = req.body;

  // Vérification des autorisations
  if (userRole !== 'directeur' && targetUserId !== currentUserId.toString()) {
    return res.status(403).json({ message: 'Accès non autorisé. Vous ne pouvez modifier que votre propre mot de passe.' });
  }

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ message: 'Le mot de passe actuel et le nouveau mot de passe sont requis.' });
  }

  try {
    // Récupérer l'utilisateur et son mot de passe actuel
    const userQuery = 'SELECT * FROM users WHERE id = $1';
    const userResult = await pool.query(userQuery, [targetUserId]);

    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: 'Utilisateur non trouvé.' });
    }

    const user = userResult.rows[0];

    // Importer les fonctions de hachage et de vérification
    const { comparePassword, hashPassword } = await import('../utils/hash.js');
    
    // Vérifier si le mot de passe actuel est correct
    const isPasswordValid = await comparePassword(currentPassword, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({ message: 'Le mot de passe actuel est incorrect.' });
    }

    // Hacher le nouveau mot de passe
    const hashedPassword = await hashPassword(newPassword);

    // Mettre à jour le mot de passe
    const updateQuery = `
      UPDATE users
      SET password = $1
      WHERE id = $2
      RETURNING id, name, email, role, service_id, avatar, created_at, updated_at
    `;
    const result = await pool.query(updateQuery, [hashedPassword, targetUserId]);

    res.status(200).json({
      message: 'Mot de passe mis à jour avec succès',
      user: result.rows[0]
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour du mot de passe:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la mise à jour du mot de passe.' });
  }
};

/**
 * Supprimer un utilisateur
 */
export const deleteUser = async (req, res) => {
  const targetUserId = req.params.id;
  const currentUserId = req.user.id;
  const userRole = req.user.role;

  // Seuls les directeurs et superadmins peuvent supprimer des utilisateurs
  if (userRole !== 'directeur' && userRole !== 'superadmin') {
    return res.status(403).json({ message: 'Accès non autorisé. Seuls les directeurs et superadmins peuvent supprimer des utilisateurs.' });
  }

  // Un administrateur ne peut pas se supprimer lui-même
  if (targetUserId === currentUserId.toString()) {
    return res.status(400).json({ message: 'Vous ne pouvez pas supprimer votre propre compte.' });
  }

  try {
    // Vérifier si l'utilisateur existe
    const checkUserQuery = 'SELECT * FROM users WHERE id = $1';
    const userResult = await pool.query(checkUserQuery, [targetUserId]);

    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: 'Utilisateur non trouvé.' });
    }

    const targetUser = userResult.rows[0];

    // Vérifier s'il y a des utilisateurs qui ont cet utilisateur comme manager
    const subordinatesQuery = 'SELECT id FROM users WHERE managed_by = $1';
    const subordinatesResult = await pool.query(subordinatesQuery, [targetUserId]);

    if (subordinatesResult.rows.length > 0) {
      // Mettre à jour les utilisateurs subordonnés pour qu'ils soient gérés par le manager du manager
      // ou par null si l'utilisateur à supprimer n'a pas de manager
      const newManagerId = targetUser.managed_by || null;
      const updateSubordinatesQuery = 'UPDATE users SET managed_by = $1 WHERE managed_by = $2';
      await pool.query(updateSubordinatesQuery, [newManagerId, targetUserId]);
    }

    // Supprimer l'utilisateur
    const deleteQuery = 'DELETE FROM users WHERE id = $1 RETURNING *';
    const result = await pool.query(deleteQuery, [targetUserId]);

    res.status(200).json({
      message: 'Utilisateur supprimé avec succès',
      user: result.rows[0]
    });
  } catch (error) {
    console.error('Erreur lors de la suppression de l\'utilisateur:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la suppression de l\'utilisateur.' });
  }
};

/**
 * Récupérer les utilisateurs par service
 */
export const getUsersByService = async (req, res) => {
  const serviceId = req.params.serviceId;
  const currentUserId = req.user.id;
  const userRole = req.user.role;

  try {
    // Vérifier si le service existe
    const serviceQuery = 'SELECT * FROM services WHERE id = $1';
    const serviceResult = await pool.query(serviceQuery, [serviceId]);

    if (serviceResult.rows.length === 0) {
      return res.status(404).json({ message: 'Service non trouvé.' });
    }

    // Vérifier les autorisations
    if (userRole !== 'directeur') {
      // Les utilisateurs non-directeur ne peuvent voir que les utilisateurs de leur propre service
      const userServiceQuery = 'SELECT service_id FROM users WHERE id = $1';
      const userServiceResult = await pool.query(userServiceQuery, [currentUserId]);
      
      if (userServiceResult.rows.length === 0 || userServiceResult.rows[0].service_id !== parseInt(serviceId)) {
        return res.status(403).json({ message: 'Accès non autorisé. Vous ne pouvez voir que les utilisateurs de votre service.' });
      }
    }

    const query = `
      SELECT u.id, u.name, u.email, u.role, u.service_id, u.avatar, u.created_at, u.updated_at, s.name as service_name
      FROM users u
      LEFT JOIN services s ON u.service_id = s.id
      WHERE u.service_id = $1
      ORDER BY u.name ASC
    `;
    const result = await pool.query(query, [serviceId]);

    res.status(200).json({
      service: serviceResult.rows[0],
      users: result.rows
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des utilisateurs par service:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la récupération des utilisateurs par service.' });
  }
};