import jwt from 'jsonwebtoken';
import pool from '../config/db.js';

/**
 * Middleware d'authentification
 * Vérifie si le token JWT est valide et ajoute les informations de l'utilisateur à la requête
 */
export const authMiddleware = async (req, res, next) => {
  try {
    // Vérifier si le token est présent dans les en-têtes
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Accès non autorisé. Token manquant.' });
    }

    // Extraire le token
    const token = authHeader.split(' ')[1];

    // Vérifier et décoder le token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Vérifier si l'utilisateur existe toujours dans la base de données
    const userQuery = `
      SELECT u.id, u.name, u.email, u.role, u.direction_id, u.sous_direction_id, u.service_id, u.managed_by,
             d.name as direction_name, sd.name as sous_direction_name, s.name as service_name
      FROM users u
      LEFT JOIN directions d ON u.direction_id = d.id
      LEFT JOIN sous_directions sd ON u.sous_direction_id = sd.id
      LEFT JOIN services s ON u.service_id = s.id
      WHERE u.id = $1
    `;
    const result = await pool.query(userQuery, [decoded.userId]);
    
    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'Utilisateur non trouvé.' });
    }

    // Ajouter les informations de l'utilisateur à la requête
    req.user = result.rows[0];
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({ message: 'Token invalide ou expiré.' });
    }
    console.error('Erreur d\'authentification:', error);
    return res.status(500).json({ message: 'Erreur serveur lors de l\'authentification.' });
  }
};

/**
 * Middleware de vérification des rôles
 * Vérifie si l'utilisateur a le rôle requis pour accéder à une ressource
 */
export const roleMiddleware = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Utilisateur non authentifié.' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Accès refusé. Vous n\'avez pas les permissions nécessaires.' });
    }

    next();
  };
};

/**
 * Middleware pour vérifier si l'utilisateur est SuperAdmin
 */
export const superAdminMiddleware = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Utilisateur non authentifié.' });
  }

  if (req.user.role !== 'superadmin') {
    return res.status(403).json({ message: 'Accès refusé. Seuls les SuperAdmins peuvent effectuer cette action.' });
  }

  next();
};

/**
 * Middleware pour vérifier si l'utilisateur peut gérer une direction
 */
export const directionManagementMiddleware = async (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Utilisateur non authentifié.' });
  }

  const { directionId } = req.params;
  const user = req.user;

  try {
    // SuperAdmin peut tout gérer
    if (user.role === 'superadmin') {
      return next();
    }

    // Directeur peut gérer sa direction
    if (user.role === 'directeur' && user.direction_id && user.direction_id.toString() === directionId) {
      return next();
    }

    return res.status(403).json({ message: 'Accès refusé. Vous ne pouvez pas gérer cette direction.' });
  } catch (error) {
    console.error('Erreur dans directionManagementMiddleware:', error);
    return res.status(500).json({ message: 'Erreur serveur.' });
  }
};

/**
 * Middleware pour vérifier si l'utilisateur peut gérer une sous-direction
 */
export const sousDirectionManagementMiddleware = async (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Utilisateur non authentifié.' });
  }

  const { sousDirectionId } = req.params;
  const user = req.user;

  try {
    // SuperAdmin peut tout gérer
    if (user.role === 'superadmin') {
      return next();
    }

    // Directeur peut gérer les sous-directions de sa direction
    if (user.role === 'directeur' && user.direction_id) {
      const sousDirectionQuery = 'SELECT direction_id FROM sous_directions WHERE id = $1';
      const result = await pool.query(sousDirectionQuery, [sousDirectionId]);
      
      if (result.rows.length > 0 && result.rows[0].direction_id === user.direction_id) {
        return next();
      }
    }

    // Sous-directeur peut gérer sa sous-direction
    if (user.role === 'sous_directeur' && user.sous_direction_id && user.sous_direction_id.toString() === sousDirectionId) {
      return next();
    }

    return res.status(403).json({ message: 'Accès refusé. Vous ne pouvez pas gérer cette sous-direction.' });
  } catch (error) {
    console.error('Erreur dans sousDirectionManagementMiddleware:', error);
    return res.status(500).json({ message: 'Erreur serveur.' });
  }
};

/**
 * Middleware pour vérifier si l'utilisateur peut gérer un service
 */
export const serviceManagementMiddleware = async (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Utilisateur non authentifié.' });
  }

  const { serviceId } = req.params;
  const user = req.user;

  try {
    // SuperAdmin peut tout gérer
    if (user.role === 'superadmin') {
      return next();
    }

    // Directeur peut gérer les services de sa direction
    if (user.role === 'directeur' && user.direction_id) {
      const serviceQuery = `
        SELECT s.sous_direction_id, sd.direction_id 
        FROM services s
        JOIN sous_directions sd ON s.sous_direction_id = sd.id
        WHERE s.id = $1
      `;
      const result = await pool.query(serviceQuery, [serviceId]);
      
      if (result.rows.length > 0 && result.rows[0].direction_id === user.direction_id) {
        return next();
      }
    }

    // Sous-directeur peut gérer les services de sa sous-direction
    if (user.role === 'sous_directeur' && user.sous_direction_id) {
      const serviceQuery = 'SELECT sous_direction_id FROM services WHERE id = $1';
      const result = await pool.query(serviceQuery, [serviceId]);
      
      if (result.rows.length > 0 && result.rows[0].sous_direction_id === user.sous_direction_id) {
        return next();
      }
    }

    // Chef de service peut gérer son service
    if (user.role === 'chef_service' && user.service_id && user.service_id.toString() === serviceId) {
      return next();
    }

    return res.status(403).json({ message: 'Accès refusé. Vous ne pouvez pas gérer ce service.' });
  } catch (error) {
    console.error('Erreur dans serviceManagementMiddleware:', error);
    return res.status(500).json({ message: 'Erreur serveur.' });
  }
};



/**
 * Middleware pour vérifier si l'utilisateur peut créer des utilisateurs
 * Vérifie la hiérarchie: SuperAdmin > Directeur > Sous_Directeur > Chef_Service > Cadre
 */
export const userCreationMiddleware = async (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Utilisateur non authentifié.' });
  }

  const { role: targetRole, direction_id, sous_direction_id, service_id } = req.body;
  const user = req.user;

  try {
    // SuperAdmin peut créer n'importe qui
    if (user.role === 'superadmin') {
      return next();
    }

    // Directeur peut créer Sous_Directeur, Chef_Service et Cadre dans sa direction
    if (user.role === 'directeur') {
      if (['sous_directeur', 'chef_service', 'cadre'].includes(targetRole)) {
        // Vérifier que la direction_id correspond à la direction du directeur
        if (direction_id && direction_id === user.direction_id) {
          return next();
        }
      }
    }

    // Sous_Directeur peut créer Chef_Service et Cadre dans sa sous-direction
    if (user.role === 'sous_directeur') {
      if (['chef_service', 'cadre'].includes(targetRole)) {
        // Vérifier que la sous_direction_id correspond à la sous-direction du sous_directeur
        if (sous_direction_id && sous_direction_id === user.sous_direction_id) {
          return next();
        }
      }
    }

    // Chef_Service peut créer des Cadres dans son service
    if (user.role === 'chef_service') {
      if (targetRole === 'cadre') {
        // Vérifier que le service_id correspond au service du chef_service
        if (service_id && service_id === user.service_id) {
          return next();
        }
      }
    }
    return res.status(403).json({ message: 'Accès refusé. Vous ne pouvez pas créer ce type d\'utilisateur.' });
  } catch (error) {
    console.error('Erreur dans userCreationMiddleware:', error);
    return res.status(500).json({ message: 'Erreur serveur.' });
  }
};