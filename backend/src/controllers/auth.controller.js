import jwt from 'jsonwebtoken';
import pool from '../config/db.js';
import { hashPassword, comparePassword } from '../utils/hash.js';

/**
 * Inscription d'un nouvel utilisateur
 */
export const register = async (req, res) => {
  const { name, email, password, role = 'cadre', direction_id, sous_direction_id, service_id, managed_by } = req.body;

  try {
    // Vérifier si l'email existe déjà
    const checkEmailQuery = 'SELECT * FROM users WHERE email = $1';
    const emailResult = await pool.query(checkEmailQuery, [email]);

    if (emailResult.rows.length > 0) {
      return res.status(400).json({ message: 'Cet email est déjà utilisé.' });
    }

    // Vérifier si la direction existe si un direction_id est fourni
    if (direction_id) {
      const checkDirectionQuery = 'SELECT * FROM directions WHERE id = $1';
      const directionResult = await pool.query(checkDirectionQuery, [direction_id]);

      if (directionResult.rows.length === 0) {
        return res.status(400).json({ message: 'La direction spécifiée n\'existe pas.' });
      }
    }

    // Vérifier si la sous-direction existe si un sous_direction_id est fourni
    if (sous_direction_id) {
      const checkSousDirectionQuery = 'SELECT * FROM sous_directions WHERE id = $1';
      const sousDirectionResult = await pool.query(checkSousDirectionQuery, [sous_direction_id]);

      if (sousDirectionResult.rows.length === 0) {
        return res.status(400).json({ message: 'La sous-direction spécifiée n\'existe pas.' });
      }
    }

    // Vérifier si le service existe si un service_id est fourni
    if (service_id) {
      const checkServiceQuery = 'SELECT * FROM services WHERE id = $1';
      const serviceResult = await pool.query(checkServiceQuery, [service_id]);

      if (serviceResult.rows.length === 0) {
        return res.status(400).json({ message: 'Le service spécifié n\'existe pas.' });
      }
    }

    // Vérifier si le manager existe si un managed_by est fourni
    if (managed_by) {
      const checkManagerQuery = 'SELECT * FROM users WHERE id = $1 AND role IN ($2, $3, $4)';
    const managerResult = await pool.query(checkManagerQuery, [managed_by, 'directeur', 'sous_directeur', 'chef_service']);

      if (managerResult.rows.length === 0) {
        return res.status(400).json({ message: 'Le gestionnaire spécifié n\'existe pas ou n\'a pas les permissions nécessaires.' });
      }
    }

    // Hasher le mot de passe
    const hashedPassword = await hashPassword(password);

    // Insérer le nouvel utilisateur
    const insertUserQuery = `
      INSERT INTO users (name, email, password, role, direction_id, sous_direction_id, service_id, managed_by)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id, name, email, role, direction_id, sous_direction_id, service_id, managed_by, created_at
    `;
    const values = [name, email, hashedPassword, role || 'cadre', direction_id || null, sous_direction_id || null, service_id || null, managed_by || null];
    const result = await pool.query(insertUserQuery, values);

    // Générer un token JWT
    const user = result.rows[0];
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'Utilisateur créé avec succès',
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
      },
      token
    });
  } catch (error) {
    console.error('Erreur lors de l\'inscription:', error);
    res.status(500).json({ message: 'Erreur serveur lors de l\'inscription.' });
  }
};

/**
 * Connexion d'un utilisateur
 */
export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Vérifier si l'utilisateur existe
    const query = `
      SELECT u.*, 
             d.name as direction_name,
             sd.name as sous_direction_name,
             s.name as service_name
      FROM users u
      LEFT JOIN directions d ON u.direction_id = d.id
      LEFT JOIN sous_directions sd ON u.sous_direction_id = sd.id
      LEFT JOIN services s ON u.service_id = s.id
      WHERE u.email = $1
    `;
    const result = await pool.query(query, [email]);

    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
    }

    const user = result.rows[0];

    // Vérifier le mot de passe
    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
    }

    // Générer un token JWT
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(200).json({
      message: 'Connexion réussie',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        direction_id: user.direction_id,
        direction_name: user.direction_name,
        sous_direction_id: user.sous_direction_id,
        sous_direction_name: user.sous_direction_name,
        service_id: user.service_id,
        service_name: user.service_name,
        managed_by: user.managed_by,
        avatar: user.avatar
      },
      token
    });
  } catch (error) {
    console.error('Erreur lors de la connexion:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la connexion.' });
  }
};

/**
 * Récupérer le profil de l'utilisateur connecté
 */
export const getProfile = async (req, res) => {
  try {
    // L'utilisateur est déjà disponible dans req.user grâce au middleware d'authentification
    const userId = req.user.id;
    
    // Récupérer les informations complètes de l'utilisateur
    const query = `
      SELECT u.id, u.name, u.email, u.role, u.direction_id, u.sous_direction_id, u.service_id, u.managed_by, u.avatar, u.created_at, 
             d.name as direction_name,
             sd.name as sous_direction_name,
             s.name as service_name
      FROM users u
      LEFT JOIN directions d ON u.direction_id = d.id
      LEFT JOIN sous_directions sd ON u.sous_direction_id = sd.id
      LEFT JOIN services s ON u.service_id = s.id
      WHERE u.id = $1
    `;
    const result = await pool.query(query, [userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Utilisateur non trouvé.' });
    }

    const user = result.rows[0];

    res.status(200).json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        direction_id: user.direction_id,
        direction_name: user.direction_name,
        sous_direction_id: user.sous_direction_id,
        sous_direction_name: user.sous_direction_name,
        service_id: user.service_id,
        service_name: user.service_name,
        managed_by: user.managed_by,
        avatar: user.avatar,
        created_at: user.created_at
      }
    });
  } catch (error) {
    console.error('Erreur lors de la récupération du profil:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la récupération du profil.' });
  }
};

/**
 * Mettre à jour le profil de l'utilisateur
 */
export const updateProfile = async (req, res) => {
  const { name, email, avatar } = req.body;
  const userId = req.user.id;

  try {
    // Vérifier si l'email est déjà utilisé par un autre utilisateur
    if (email) {
      const checkEmailQuery = 'SELECT * FROM users WHERE email = $1 AND id != $2';
      const emailResult = await pool.query(checkEmailQuery, [email, userId]);

      if (emailResult.rows.length > 0) {
        return res.status(400).json({ message: 'Cet email est déjà utilisé par un autre utilisateur.' });
      }
    }

    // Construire la requête de mise à jour
    let updateQuery = 'UPDATE users SET ';
    const updateValues = [];
    const updateFields = [];
    let paramIndex = 1;

    if (name) {
      updateFields.push(`name = $${paramIndex}`);
      updateValues.push(name);
      paramIndex++;
    }

    if (email) {
      updateFields.push(`email = $${paramIndex}`);
      updateValues.push(email);
      paramIndex++;
    }

    if (avatar) {
      updateFields.push(`avatar = $${paramIndex}`);
      updateValues.push(avatar);
      paramIndex++;
    }

    // Si aucun champ à mettre à jour
    if (updateFields.length === 0) {
      return res.status(400).json({ message: 'Aucune donnée fournie pour la mise à jour.' });
    }

    updateQuery += updateFields.join(', ');
    updateQuery += ` WHERE id = $${paramIndex} RETURNING id, name, email, role, service_id, avatar, created_at, updated_at`;
    updateValues.push(userId);

    const result = await pool.query(updateQuery, updateValues);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Utilisateur non trouvé.' });
    }

    const updatedUser = result.rows[0];

    res.status(200).json({
      message: 'Profil mis à jour avec succès',
      user: updatedUser
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour du profil:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la mise à jour du profil.' });
  }
};

/**
 * Vérifier la validité du token JWT
 */
export const verifyToken = (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ valid: false, message: 'Token manquant.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    res.status(200).json({
      valid: true,
      user: {
        userId: decoded.userId,
        role: decoded.role
      }
    });
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({ valid: false, message: 'Token invalide ou expiré.' });
    }
    console.error('Erreur lors de la vérification du token:', error);
    res.status(500).json({ valid: false, message: 'Erreur serveur lors de la vérification du token.' });
  }
};