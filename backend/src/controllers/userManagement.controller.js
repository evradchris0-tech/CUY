import jwt from 'jsonwebtoken';
import pool from '../config/db.js';
import { hashPassword } from '../utils/hash.js';

/**
 * Créer un nouvel utilisateur selon la hiérarchie
 */
export const createUser = async (req, res) => {
  const { name, email, password, role, direction_id, sous_direction_id, service_id, managed_by } = req.body;
  const creator = req.user;

  // Debug logs removed

  try {
    // Vérifier si l'email existe déjà
    const checkEmailQuery = 'SELECT * FROM users WHERE email = $1';
    const emailResult = await pool.query(checkEmailQuery, [email]);

    if (emailResult.rows.length > 0) {
      return res.status(400).json({ message: 'Cet email est déjà utilisé.' });
    }

    // Validation des données selon le rôle du créateur
    let finalDirectionId = direction_id;
    let finalSousDirectionId = sous_direction_id;
    let finalServiceId = service_id;
    let finalManagedBy = managed_by || creator.id; // Utiliser le managed_by du frontend ou l'ID du créateur par défaut

    // Logique de validation selon la hiérarchie
    if (creator.role === 'superadmin') {
      // SuperAdmin peut créer tous les rôles
      if (!['directeur', 'sous_directeur', 'chef_service', 'cadre'].includes(role)) {
        return res.status(400).json({ message: 'Rôle invalide.' });
      }
      // Validation des IDs selon le rôle
      if (role === 'directeur' && !direction_id) {
        return res.status(400).json({ message: 'Une direction est requise pour un directeur.' });
      }
      if (role === 'sous_directeur' && (!direction_id || !sous_direction_id)) {
        return res.status(400).json({ message: 'Une direction et une sous-direction sont requises pour un sous-directeur.' });
      }
      if (role === 'chef_service' && (!direction_id || !sous_direction_id || !service_id)) {
        return res.status(400).json({ message: 'Une direction, une sous-direction et un service sont requis pour un chef de service.' });
      }
      if (role === 'cadre' && (!direction_id || !sous_direction_id || !service_id)) {
        return res.status(400).json({ message: 'Une direction, une sous-direction et un service sont requis pour un cadre.' });
      }
      // Pour les cadres créés par superadmin, utiliser les IDs fournis
      finalDirectionId = direction_id;
      finalSousDirectionId = sous_direction_id;
      finalServiceId = service_id;
    } else if (creator.role === 'directeur') {
      // Directeur peut créer sous_directeur, chef_service et cadre dans sa direction
      if (!['sous_directeur', 'chef_service', 'cadre'].includes(role)) {
        return res.status(403).json({ message: 'Vous ne pouvez créer que des sous-directeurs, chefs de service ou cadres.' });
      }
      
      finalDirectionId = creator.direction_id;
      
      if (role === 'sous_directeur') {
        if (!sous_direction_id) {
          return res.status(400).json({ message: 'Une sous-direction est requise pour un sous-directeur.' });
        }
        // Vérifier que la sous-direction appartient à la direction du directeur
        const sousDirectionQuery = 'SELECT * FROM sous_directions WHERE id = $1 AND direction_id = $2';
        const sousDirectionResult = await pool.query(sousDirectionQuery, [sous_direction_id, creator.direction_id]);
        if (sousDirectionResult.rows.length === 0) {
          return res.status(400).json({ message: 'Cette sous-direction n\'appartient pas à votre direction.' });
        }
        finalSousDirectionId = sous_direction_id;
        
        // Debug logs removed
        
      } else if (role === 'chef_service' || role === 'cadre') {
        if (!sous_direction_id || !service_id) {
          return res.status(400).json({ message: 'Une sous-direction et un service sont requis.' });
        }
        // Vérifier que le service appartient à une sous-direction de la direction du directeur
        const serviceQuery = `
          SELECT s.* FROM services s
          JOIN sous_directions sd ON s.sous_direction_id = sd.id
          WHERE s.id = $1 AND sd.direction_id = $2
        `;
        const serviceResult = await pool.query(serviceQuery, [service_id, creator.direction_id]);
        if (serviceResult.rows.length === 0) {
          return res.status(400).json({ message: 'Ce service n\'appartient pas à votre direction.' });
        }
        finalDirectionId = creator.direction_id; // Assigner la direction du créateur
        finalSousDirectionId = sous_direction_id;
        finalServiceId = service_id;
      }
    } else if (creator.role === 'sous_directeur') {
      // Sous-directeur peut créer chef_service et cadre dans sa sous-direction
      if (!['chef_service', 'cadre'].includes(role)) {
        return res.status(403).json({ message: 'Vous ne pouvez créer que des chefs de service ou cadres.' });
      }
      
      finalDirectionId = creator.direction_id;
      finalSousDirectionId = creator.sous_direction_id;
      
      if (!service_id) {
        return res.status(400).json({ message: 'Un service est requis.' });
      }
      // Vérifier que le service appartient à la sous-direction du sous-directeur
      const serviceQuery = 'SELECT * FROM services WHERE id = $1 AND sous_direction_id = $2';
      const serviceResult = await pool.query(serviceQuery, [service_id, creator.sous_direction_id]);
      if (serviceResult.rows.length === 0) {
        return res.status(400).json({ message: 'Ce service n\'appartient pas à votre sous-direction.' });
      }
      finalServiceId = service_id;
    } else if (creator.role === 'chef_service') {
      // Chef de service peut créer des cadres et employés dans son service
      if (!['cadre', 'employe'].includes(role)) {
        return res.status(403).json({ message: 'Vous ne pouvez créer que des cadres ou employés.' });
      }
      
      // Hériter automatiquement de la hiérarchie du chef de service
      finalDirectionId = creator.direction_id;
      finalSousDirectionId = creator.sous_direction_id;
      finalServiceId = creator.service_id;
      
    } else {
      return res.status(403).json({ message: 'Vous n\'avez pas les permissions pour créer des utilisateurs.' });
    }

    // Hacher le mot de passe
    const hashedPassword = await hashPassword(password);

    // Créer l'utilisateur
    // Debug final values removed
    
    const createUserQuery = `
      INSERT INTO users (name, email, password, role, direction_id, sous_direction_id, service_id, managed_by)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id, name, email, role, direction_id, sous_direction_id, service_id, managed_by, created_at
    `;
    const values = [name, email, hashedPassword, role, finalDirectionId, finalSousDirectionId, finalServiceId, finalManagedBy];
    
    // Values for insertion
    
    const result = await pool.query(createUserQuery, values);
    const user = result.rows[0];

    // Émettre un événement WebSocket pour notifier la création d'utilisateur
    const io = req.app.get('io');
    if (io) {
      io.emit('user-created', {
        type: 'user-created',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          direction_id: user.direction_id,
          sous_direction_id: user.sous_direction_id,
          service_id: user.service_id
        },
        createdBy: creator.id
      });
    }

    res.status(201).json({
      message: 'Utilisateur créé avec succès.',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        direction_id: user.direction_id,
        sous_direction_id: user.sous_direction_id,
        service_id: user.service_id,
        managed_by: user.managed_by,
        created_at: user.created_at
      }
    });
  } catch (error) {
    console.error('Erreur lors de la création de l\'utilisateur:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la création de l\'utilisateur.' });
  }
};

/**
 * Récupérer les utilisateurs par direction
 */
export const getUsersByDirection = async (req, res) => {
  const directionId = req.params.directionId;
  const user = req.user;

  try {
    const query = `
      SELECT u.id, u.name, u.email, u.role, u.direction_id, u.sous_direction_id, u.service_id, u.managed_by, u.created_at,
             d.name as direction_name,
             sd.name as sous_direction_name,
             s.name as service_name,
             m.name as manager_name
      FROM users u
      LEFT JOIN directions d ON u.direction_id = d.id
      LEFT JOIN sous_directions sd ON u.sous_direction_id = sd.id
      LEFT JOIN services s ON u.service_id = s.id
      LEFT JOIN users m ON u.managed_by = m.id
      WHERE u.direction_id = $1
      ORDER BY u.role, u.name
    `;
    
    const result = await pool.query(query, [directionId]);
    
    res.status(200).json({
      users: result.rows
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des utilisateurs par direction:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la récupération des utilisateurs.' });
  }
};

/**
 * Récupérer les utilisateurs par sous-direction
 */
export const getUsersBySousDirection = async (req, res) => {
  const sousDirectionId = req.params.sousDirectionId;
  const user = req.user;

  try {
    const query = `
      SELECT u.id, u.name, u.email, u.role, u.direction_id, u.sous_direction_id, u.service_id, u.managed_by, u.created_at,
             d.name as direction_name,
             sd.name as sous_direction_name,
             s.name as service_name,
             m.name as manager_name
      FROM users u
      LEFT JOIN directions d ON u.direction_id = d.id
      LEFT JOIN sous_directions sd ON u.sous_direction_id = sd.id
      LEFT JOIN services s ON u.service_id = s.id
      LEFT JOIN users m ON u.managed_by = m.id
      WHERE u.sous_direction_id = $1
      ORDER BY u.role, u.name
    `;
    
    const result = await pool.query(query, [sousDirectionId]);
    
    res.status(200).json({
      users: result.rows
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des utilisateurs par sous-direction:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la récupération des utilisateurs.' });
  }
};

/**
 * Récupérer les utilisateurs par service
 */
export const getUsersByService = async (req, res) => {
  const serviceId = req.params.serviceId;
  const user = req.user;

  try {
    const query = `
      SELECT u.id, u.name, u.email, u.role, u.direction_id, u.sous_direction_id, u.service_id, u.managed_by, u.created_at,
             d.name as direction_name,
             sd.name as sous_direction_name,
             s.name as service_name,
             m.name as manager_name
      FROM users u
      LEFT JOIN directions d ON u.direction_id = d.id
      LEFT JOIN sous_directions sd ON u.sous_direction_id = sd.id
      LEFT JOIN services s ON u.service_id = s.id
      LEFT JOIN users m ON u.managed_by = m.id
      WHERE u.service_id = $1
      ORDER BY u.role, u.name
    `;
    
    const result = await pool.query(query, [serviceId]);
    
    res.status(200).json({
      users: result.rows
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des utilisateurs par service:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la récupération des utilisateurs.' });
  }
};

/**
 * Mettre à jour le rôle d'un utilisateur
 */
export const updateUserRole = async (req, res) => {
  const userId = req.params.userId;
  const { role, direction_id, sous_direction_id, service_id } = req.body;
  const currentUser = req.user;

  try {
    // Vérifier que l'utilisateur à modifier existe
    const userQuery = 'SELECT * FROM users WHERE id = $1';
    const userResult = await pool.query(userQuery, [userId]);
    
    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: 'Utilisateur non trouvé.' });
    }
    
    const targetUser = userResult.rows[0];
    
    // Vérifications de permissions selon le rôle
    if (currentUser.role === 'superadmin') {
      // SuperAdmin peut tout modifier
    } else if (currentUser.role === 'directeur') {
      // Un directeur ne peut modifier que les utilisateurs de sa direction
      if (targetUser.direction_id !== currentUser.direction_id) {
        return res.status(403).json({ message: 'Vous ne pouvez modifier que les utilisateurs de votre direction.' });
      }
      // Un directeur ne peut pas promouvoir quelqu'un au rang de superadmin ou directeur
      if (role === 'superadmin' || role === 'directeur') {
        return res.status(403).json({ message: 'Vous ne pouvez pas promouvoir quelqu\'un à ce niveau.' });
      }
    } else if (currentUser.role === 'sous_directeur') {
      // Un sous-directeur ne peut modifier que les utilisateurs de sa sous-direction
      if (targetUser.sous_direction_id !== currentUser.sous_direction_id) {
        return res.status(403).json({ message: 'Vous ne pouvez modifier que les utilisateurs de votre sous-direction.' });
      }
      // Un sous-directeur ne peut pas promouvoir quelqu'un au rang de superadmin, directeur ou sous-directeur
      if (role === 'superadmin' || role === 'directeur' || role === 'sous_directeur') {
        return res.status(403).json({ message: 'Vous ne pouvez pas promouvoir quelqu\'un à ce niveau.' });
      }
    } else if (currentUser.role === 'chef_service') {
      // Un chef de service ne peut modifier que les utilisateurs de son service
      if (targetUser.service_id !== currentUser.service_id) {
        return res.status(403).json({ message: 'Vous ne pouvez modifier que les utilisateurs de votre service.' });
      }
      // Un chef de service ne peut pas promouvoir quelqu'un au rang de superadmin, directeur, sous-directeur ou chef de service
      if (role === 'superadmin' || role === 'directeur' || role === 'sous_directeur' || role === 'chef_service') {
        return res.status(403).json({ message: 'Vous ne pouvez pas promouvoir quelqu\'un à ce niveau.' });
      }
    } else {
      return res.status(403).json({ message: 'Vous n\'avez pas les permissions pour modifier des utilisateurs.' });
    }

    // Construire la requête de mise à jour
    let updateFields = [];
    let values = [];
    let valueIndex = 1;

    if (role) {
      updateFields.push(`role = $${valueIndex}`);
      values.push(role);
      valueIndex++;
    }

    if (direction_id !== undefined) {
      updateFields.push(`direction_id = $${valueIndex}`);
      values.push(direction_id);
      valueIndex++;
    }

    if (sous_direction_id !== undefined) {
      updateFields.push(`sous_direction_id = $${valueIndex}`);
      values.push(sous_direction_id);
      valueIndex++;
    }

    if (service_id !== undefined) {
      updateFields.push(`service_id = $${valueIndex}`);
      values.push(service_id);
      valueIndex++;
    }

    if (updateFields.length === 0) {
      return res.status(400).json({ message: 'Aucune modification fournie.' });
    }

    updateFields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(userId);

    const updateQuery = `
      UPDATE users 
      SET ${updateFields.join(', ')}
      WHERE id = $${valueIndex}
      RETURNING id, name, email, role, direction_id, sous_direction_id, service_id, updated_at
    `;

    const result = await pool.query(updateQuery, values);
    const updatedUser = result.rows[0];

    res.status(200).json({
      message: 'Utilisateur mis à jour avec succès.',
      user: updatedUser
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour de l\'utilisateur:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la mise à jour de l\'utilisateur.' });
  }
};

/**
 * Supprimer un utilisateur
 */
export const deleteUser = async (req, res) => {
  const userId = req.params.userId;
  const currentUser = req.user;

  try {
    // Vérifier que l'utilisateur à supprimer existe
    const userQuery = 'SELECT * FROM users WHERE id = $1';
    const userResult = await pool.query(userQuery, [userId]);
    
    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: 'Utilisateur non trouvé.' });
    }
    
    const targetUser = userResult.rows[0];
    
    // Empêcher la suppression du superadmin
    if (targetUser.role === 'superadmin') {
      return res.status(403).json({ message: 'Impossible de supprimer le superadmin.' });
    }
    
    // Vérifications de permissions selon le rôle
    if (currentUser.role === 'superadmin') {
      // SuperAdmin peut supprimer tout le monde sauf les autres superadmins
    } else if (currentUser.role === 'directeur') {
      // Un directeur ne peut supprimer que les utilisateurs de sa direction
      if (targetUser.direction_id !== currentUser.direction_id) {
        return res.status(403).json({ message: 'Vous ne pouvez supprimer que les utilisateurs de votre direction.' });
      }
    } else if (currentUser.role === 'sous_directeur') {
      // Un sous-directeur ne peut supprimer que les utilisateurs de sa sous-direction
      if (targetUser.sous_direction_id !== currentUser.sous_direction_id) {
        return res.status(403).json({ message: 'Vous ne pouvez supprimer que les utilisateurs de votre sous-direction.' });
      }
    } else {
      return res.status(403).json({ message: 'Vous n\'avez pas les permissions pour supprimer des utilisateurs.' });
    }

    // Vérifier s'il y a des utilisateurs qui ont cet utilisateur comme manager
    const subordinatesQuery = 'SELECT id FROM users WHERE managed_by = $1';
    const subordinatesResult = await pool.query(subordinatesQuery, [userId]);

    if (subordinatesResult.rows.length > 0) {
      // Mettre à jour les utilisateurs subordonnés pour qu'ils soient gérés par le manager du manager
      // ou par null si l'utilisateur à supprimer n'a pas de manager
      const newManagerId = targetUser.managed_by || null;
      const updateSubordinatesQuery = 'UPDATE users SET managed_by = $1 WHERE managed_by = $2';
      await pool.query(updateSubordinatesQuery, [newManagerId, userId]);
    }

    // Supprimer l'utilisateur
    const deleteQuery = 'DELETE FROM users WHERE id = $1';
    await pool.query(deleteQuery, [userId]);

    res.status(200).json({
      message: 'Utilisateur supprimé avec succès.'
    });
  } catch (error) {
    console.error('Erreur lors de la suppression de l\'utilisateur:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la suppression de l\'utilisateur.' });
  }
};

/**
 * Obtenir la hiérarchie organisationnelle (directions, sous-directions, services)
 */
export const getHierarchy = async (req, res) => {
  const user = req.user;

  try {
    let directionsQuery;
    let directionsParams = [];

    if (user.role === 'superadmin') {
      // SuperAdmin voit toute la hiérarchie
      directionsQuery = `
        SELECT 
          d.id, d.name, d.description, d.created_at, d.updated_at,
          'direction' as type,
          COUNT(DISTINCT u.id) as users_count,
          COUNT(DISTINCT CASE WHEN u.role = 'directeur' THEN u.id END) as managers_count
        FROM directions d
        LEFT JOIN users u ON u.direction_id = d.id
        GROUP BY d.id, d.name, d.description, d.created_at, d.updated_at
        ORDER BY d.name
      `;
    } else if (user.role === 'directeur') {
      // Directeur voit sa direction uniquement
      directionsQuery = `
        SELECT 
          d.id, d.name, d.description, d.created_at, d.updated_at,
          'direction' as type,
          COUNT(DISTINCT u.id) as users_count,
          COUNT(DISTINCT CASE WHEN u.role = 'directeur' THEN u.id END) as managers_count
        FROM directions d
        LEFT JOIN users u ON u.direction_id = d.id
        WHERE d.id = $1
        GROUP BY d.id, d.name, d.description, d.created_at, d.updated_at
        ORDER BY d.name
      `;
      directionsParams = [user.direction_id];
    } else {
      return res.status(403).json({ message: 'Accès refusé.' });
    }

    const directionsResult = await pool.query(directionsQuery, directionsParams);
    const directions = directionsResult.rows;

    // Pour chaque direction, récupérer ses sous-directions
    for (let direction of directions) {
      const sousDirectionsQuery = `
        SELECT 
          sd.id, sd.name, sd.description, sd.direction_id, sd.created_at, sd.updated_at,
          'sous_direction' as type,
          COUNT(DISTINCT u.id) as users_count,
          COUNT(DISTINCT CASE WHEN u.role = 'sous_directeur' THEN u.id END) as managers_count
        FROM sous_directions sd
        LEFT JOIN users u ON u.sous_direction_id = sd.id
        WHERE sd.direction_id = $1
        GROUP BY sd.id, sd.name, sd.description, sd.direction_id, sd.created_at, sd.updated_at
        ORDER BY sd.name
      `;
      
      const sousDirectionsResult = await pool.query(sousDirectionsQuery, [direction.id]);
      direction.sous_directions = sousDirectionsResult.rows;

      // Pour chaque sous-direction, récupérer ses services
      for (let sousDirection of direction.sous_directions) {
        const servicesQuery = `
          SELECT 
            s.id, s.name, s.description, s.sous_direction_id, s.created_at, s.updated_at,
            'service' as type,
            COUNT(DISTINCT u.id) as users_count,
            COUNT(DISTINCT CASE WHEN u.role = 'chef_service' THEN u.id END) as managers_count
          FROM services s
          LEFT JOIN users u ON u.service_id = s.id
          WHERE s.sous_direction_id = $1
          GROUP BY s.id, s.name, s.description, s.sous_direction_id, s.created_at, s.updated_at
          ORDER BY s.name
        `;
        
        const servicesResult = await pool.query(servicesQuery, [sousDirection.id]);
        sousDirection.services = servicesResult.rows;

        // Pour chaque service, récupérer ses utilisateurs
        for (let service of sousDirection.services) {
          const usersQuery = `
            SELECT 
              u.id, u.name, u.email, u.role, u.created_at
            FROM users u
            WHERE u.service_id = $1
            ORDER BY u.role, u.name
          `;
          
          const usersResult = await pool.query(usersQuery, [service.id]);
          service.users = usersResult.rows;
        }

        // Récupérer les utilisateurs de la sous-direction (sans service spécifique)
        const sousDirectionUsersQuery = `
          SELECT 
            u.id, u.name, u.email, u.role, u.created_at
          FROM users u
          WHERE u.sous_direction_id = $1 AND u.service_id IS NULL
          ORDER BY u.role, u.name
        `;
        
        const sousDirectionUsersResult = await pool.query(sousDirectionUsersQuery, [sousDirection.id]);
        sousDirection.users = sousDirectionUsersResult.rows;
      }

      // Récupérer les utilisateurs de la direction (sans sous-direction spécifique)
      const directionUsersQuery = `
        SELECT 
          u.id, u.name, u.email, u.role, u.created_at
        FROM users u
        WHERE u.direction_id = $1 AND u.sous_direction_id IS NULL AND u.service_id IS NULL
        ORDER BY u.role, u.name
      `;
      
      const directionUsersResult = await pool.query(directionUsersQuery, [direction.id]);
      direction.users = directionUsersResult.rows;
    }

    res.status(200).json({
      hierarchy: directions,
      total: directions.length
    });
  } catch (error) {
    console.error('Erreur lors de la récupération de la hiérarchie:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la récupération de la hiérarchie.' });
  }
};

/**
 * Obtenir la hiérarchie des utilisateurs avec les relations manager-subordonné
 */
export const getUsersHierarchy = async (req, res) => {
  const user = req.user;

  try {
    let query;
    let params = [];

    if (user.role === 'superadmin') {
      // SuperAdmin voit toute la hiérarchie
      query = `
        WITH RECURSIVE user_hierarchy AS (
          -- Utilisateurs de niveau supérieur (sans manager ou managers de niveau supérieur)
          SELECT 
            u.id, u.name, u.email, u.role, u.direction_id, u.sous_direction_id, u.service_id, u.managed_by,
            d.name as direction_name, sd.name as sous_direction_name, s.name as service_name,
            COALESCE(task_counts.tasks_count, 0) as tasks_count,
            COALESCE(demande_counts.demandes_count, 0) as demandes_count,
            0 as level
          FROM users u
          LEFT JOIN directions d ON u.direction_id = d.id
          LEFT JOIN sous_directions sd ON u.sous_direction_id = sd.id
          LEFT JOIN services s ON u.service_id = s.id
          LEFT JOIN (
            SELECT user_id, COUNT(*) as tasks_count
            FROM tasks
            GROUP BY user_id
          ) task_counts ON u.id = task_counts.user_id
          LEFT JOIN (
            SELECT user_id, COUNT(*) as demandes_count
            FROM demandes
            GROUP BY user_id
          ) demande_counts ON u.id = demande_counts.user_id
          WHERE u.managed_by IS NULL OR u.role = 'directeur'
          
          UNION ALL
          
          -- Subordonnés récursifs
          SELECT 
            u.id, u.name, u.email, u.role, u.direction_id, u.sous_direction_id, u.service_id, u.managed_by,
            d.name as direction_name, sd.name as sous_direction_name, s.name as service_name,
            COALESCE(task_counts.tasks_count, 0) as tasks_count,
            COALESCE(demande_counts.demandes_count, 0) as demandes_count,
            uh.level + 1
          FROM users u
          INNER JOIN user_hierarchy uh ON u.managed_by = uh.id
          LEFT JOIN directions d ON u.direction_id = d.id
          LEFT JOIN sous_directions sd ON u.sous_direction_id = sd.id
          LEFT JOIN services s ON u.service_id = s.id
          LEFT JOIN (
            SELECT user_id, COUNT(*) as tasks_count
            FROM tasks
            GROUP BY user_id
          ) task_counts ON u.id = task_counts.user_id
          LEFT JOIN (
            SELECT user_id, COUNT(*) as demandes_count
            FROM demandes
            GROUP BY user_id
          ) demande_counts ON u.id = demande_counts.user_id
        )
        SELECT * FROM user_hierarchy
        ORDER BY level, role, name
      `;
    } else if (user.role === 'directeur') {
      // Directeur voit sa hiérarchie (lui-même et tous ses subordonnés)
      query = `
        WITH RECURSIVE user_hierarchy AS (
          -- Le directeur lui-même
          SELECT 
            u.id, u.name, u.email, u.role, u.direction_id, u.sous_direction_id, u.service_id, u.managed_by,
            d.name as direction_name, sd.name as sous_direction_name, s.name as service_name,
            COALESCE(task_counts.tasks_count, 0) as tasks_count,
            COALESCE(demande_counts.demandes_count, 0) as demandes_count,
            0 as level
          FROM users u
          LEFT JOIN directions d ON u.direction_id = d.id
          LEFT JOIN sous_directions sd ON u.sous_direction_id = sd.id
          LEFT JOIN services s ON u.service_id = s.id
          LEFT JOIN (
            SELECT user_id, COUNT(*) as tasks_count
            FROM tasks
            GROUP BY user_id
          ) task_counts ON u.id = task_counts.user_id
          LEFT JOIN (
            SELECT user_id, COUNT(*) as demandes_count
            FROM demandes
            GROUP BY user_id
          ) demande_counts ON u.id = demande_counts.user_id
          WHERE u.id = $1
          
          UNION ALL
          
          -- Tous les subordonnés dans sa direction (récursif)
          SELECT 
            u.id, u.name, u.email, u.role, u.direction_id, u.sous_direction_id, u.service_id, u.managed_by,
            d.name as direction_name, sd.name as sous_direction_name, s.name as service_name,
            COALESCE(task_counts.tasks_count, 0) as tasks_count,
            COALESCE(demande_counts.demandes_count, 0) as demandes_count,
            uh.level + 1
          FROM users u
          INNER JOIN user_hierarchy uh ON u.managed_by = uh.id
          LEFT JOIN directions d ON u.direction_id = d.id
          LEFT JOIN sous_directions sd ON u.sous_direction_id = sd.id
          LEFT JOIN services s ON u.service_id = s.id
          LEFT JOIN (
            SELECT user_id, COUNT(*) as tasks_count
            FROM tasks
            GROUP BY user_id
          ) task_counts ON u.id = task_counts.user_id
          LEFT JOIN (
            SELECT user_id, COUNT(*) as demandes_count
            FROM demandes
            GROUP BY user_id
          ) demande_counts ON u.id = demande_counts.user_id
          WHERE u.direction_id = $2
        )
        SELECT * FROM user_hierarchy
        ORDER BY level, role, name
      `;
      params = [user.id, user.direction_id];
    } else if (user.role === 'sous_directeur') {
      // Sous-directeur voit sa hiérarchie
      query = `
        WITH RECURSIVE user_hierarchy AS (
          -- Le sous-directeur lui-même
          SELECT 
            u.id, u.name, u.email, u.role, u.direction_id, u.sous_direction_id, u.service_id, u.managed_by,
            d.name as direction_name, sd.name as sous_direction_name, s.name as service_name,
            COALESCE(task_counts.tasks_count, 0) as tasks_count,
            COALESCE(demande_counts.demandes_count, 0) as demandes_count,
            0 as level
          FROM users u
          LEFT JOIN directions d ON u.direction_id = d.id
          LEFT JOIN sous_directions sd ON u.sous_direction_id = sd.id
          LEFT JOIN services s ON u.service_id = s.id
          LEFT JOIN (
            SELECT user_id, COUNT(*) as tasks_count
            FROM tasks
            GROUP BY user_id
          ) task_counts ON u.id = task_counts.user_id
          LEFT JOIN (
            SELECT user_id, COUNT(*) as demandes_count
            FROM demandes
            GROUP BY user_id
          ) demande_counts ON u.id = demande_counts.user_id
          WHERE u.id = $1
          
          UNION ALL
          
          -- Tous les subordonnés dans sa sous-direction (récursif)
          SELECT 
            u.id, u.name, u.email, u.role, u.direction_id, u.sous_direction_id, u.service_id, u.managed_by,
            d.name as direction_name, sd.name as sous_direction_name, s.name as service_name,
            COALESCE(task_counts.tasks_count, 0) as tasks_count,
            COALESCE(demande_counts.demandes_count, 0) as demandes_count,
            uh.level + 1
          FROM users u
          INNER JOIN user_hierarchy uh ON u.managed_by = uh.id
          LEFT JOIN directions d ON u.direction_id = d.id
          LEFT JOIN sous_directions sd ON u.sous_direction_id = sd.id
          LEFT JOIN services s ON u.service_id = s.id
          LEFT JOIN (
            SELECT user_id, COUNT(*) as tasks_count
            FROM tasks
            GROUP BY user_id
          ) task_counts ON u.id = task_counts.user_id
          LEFT JOIN (
            SELECT user_id, COUNT(*) as demandes_count
            FROM demandes
            GROUP BY user_id
          ) demande_counts ON u.id = demande_counts.user_id
          WHERE u.sous_direction_id = $2
        )
        SELECT * FROM user_hierarchy
        ORDER BY level, role, name
      `;
      params = [user.id, user.sous_direction_id];
    } else {
      return res.status(403).json({ message: 'Accès refusé.' });
    }

    const result = await pool.query(query, params);
    const flatHierarchy = result.rows;

    // Construire la hiérarchie imbriquée
    const buildHierarchy = (users, parentId = null, level = 0) => {
      return users
        .filter(user => {
          if (level === 0) {
            return user.managed_by === parentId || user.level === 0;
          }
          return user.managed_by === parentId;
        })
        .map(user => ({
          ...user,
          subordinates: buildHierarchy(users, user.id, level + 1)
        }));
    };

    const hierarchy = buildHierarchy(flatHierarchy);

    res.status(200).json({
      hierarchy: hierarchy,
      total: hierarchy.length
    });
  } catch (error) {
    console.error('Erreur lors de la récupération de la hiérarchie des utilisateurs:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la récupération de la hiérarchie des utilisateurs.' });
  }
};