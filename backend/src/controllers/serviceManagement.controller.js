import pool from '../config/db.js';

/**
 * Créer une nouvelle direction (SuperAdmin uniquement)
 */
export const createDirection = async (req, res) => {
  const { name, description } = req.body;

  try {
    // Vérifier si la direction existe déjà
    const checkDirectionQuery = 'SELECT * FROM directions WHERE name = $1';
    const directionResult = await pool.query(checkDirectionQuery, [name]);

    if (directionResult.rows.length > 0) {
      return res.status(400).json({ message: 'Ce nom de direction est déjà utilisé.' });
    }

    // Créer la direction
    const insertDirectionQuery = `
      INSERT INTO directions (name, description)
      VALUES ($1, $2)
      RETURNING id, name, description, created_at
    `;
    
    const result = await pool.query(insertDirectionQuery, [name, description]);

    res.status(201).json({
      message: 'Direction créée avec succès',
      direction: result.rows[0]
    });
  } catch (error) {
    console.error('Erreur lors de la création de la direction:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la création de la direction.' });
  }
};

/**
 * Créer une nouvelle sous-direction
 */
export const createSousDirection = async (req, res) => {
  const { name, description, direction_id } = req.body;
  const user = req.user;

  try {
    // Vérifier les permissions
    if (user.role === 'directeur') {
      // Directeur peut créer des sous-directions dans sa direction uniquement
      if (direction_id !== user.direction_id) {
        return res.status(403).json({ message: 'Vous ne pouvez créer des sous-directions que dans votre direction.' });
      }
    } else if (user.role !== 'superadmin') {
      return res.status(403).json({ message: 'Accès refusé.' });
    }

    // Vérifier si la direction parent existe
    const checkParentQuery = 'SELECT * FROM directions WHERE id = $1';
    const parentResult = await pool.query(checkParentQuery, [direction_id]);

    if (parentResult.rows.length === 0) {
      return res.status(400).json({ message: 'La direction parent spécifiée n\'existe pas.' });
    }

    // Vérifier si la sous-direction existe déjà
    const checkSousDirectionQuery = 'SELECT * FROM sous_directions WHERE name = $1';
    const sousDirectionResult = await pool.query(checkSousDirectionQuery, [name]);

    if (sousDirectionResult.rows.length > 0) {
      return res.status(400).json({ message: 'Ce nom de sous-direction est déjà utilisé.' });
    }

    // Créer la sous-direction
    const insertSousDirectionQuery = `
      INSERT INTO sous_directions (name, description, direction_id)
      VALUES ($1, $2, $3)
      RETURNING id, name, description, direction_id, created_at
    `;
    
    const result = await pool.query(insertSousDirectionQuery, [name, description, direction_id]);

    res.status(201).json({
      message: 'Sous-direction créée avec succès',
      sousDirection: result.rows[0]
    });
  } catch (error) {
    console.error('Erreur lors de la création de la sous-direction:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la création de la sous-direction.' });
  }
};

/**
 * Créer un nouveau service
 */
export const createService = async (req, res) => {
  const { name, description, sous_direction_id } = req.body;
  const user = req.user;

  try {
    // Vérifier les permissions
    if (user.role === 'sous_directeur') {
      // Sous-directeur peut créer des services dans sa sous-direction uniquement
      if (sous_direction_id !== user.sous_direction_id) {
        return res.status(403).json({ message: 'Vous ne pouvez créer des services que dans votre sous-direction.' });
      }
    } else if (user.role === 'directeur') {
      // Vérifier que la sous-direction appartient à sa direction
      const checkSousDirectionQuery = 'SELECT * FROM sous_directions WHERE id = $1 AND direction_id = $2';
      const sousDirectionResult = await pool.query(checkSousDirectionQuery, [sous_direction_id, user.direction_id]);
      
      if (sousDirectionResult.rows.length === 0) {
        return res.status(403).json({ message: 'Cette sous-direction n\'appartient pas à votre direction.' });
      }
    } else if (user.role !== 'superadmin') {
      return res.status(403).json({ message: 'Accès refusé.' });
    }

    // Vérifier si la sous-direction parent existe
    const checkParentQuery = 'SELECT * FROM sous_directions WHERE id = $1';
    const parentResult = await pool.query(checkParentQuery, [sous_direction_id]);

    if (parentResult.rows.length === 0) {
      return res.status(400).json({ message: 'La sous-direction parent spécifiée n\'existe pas.' });
    }

    // Vérifier si le service existe déjà
    const checkServiceQuery = 'SELECT * FROM services WHERE name = $1';
    const serviceResult = await pool.query(checkServiceQuery, [name]);

    if (serviceResult.rows.length > 0) {
      return res.status(400).json({ message: 'Ce nom de service est déjà utilisé.' });
    }

    // Créer le service
    const insertServiceQuery = `
      INSERT INTO services (name, description, sous_direction_id)
      VALUES ($1, $2, $3)
      RETURNING id, name, description, sous_direction_id, created_at
    `;
    
    const result = await pool.query(insertServiceQuery, [name, description, sous_direction_id]);

    res.status(201).json({
      message: 'Service créé avec succès',
      service: result.rows[0]
    });
  } catch (error) {
    console.error('Erreur lors de la création du service:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la création du service.' });
  }
};



/**
 * Obtenir toutes les directions
 */
export const getAllDirections = async (req, res) => {
  const user = req.user;

  try {
    let query;
    let params = [];

    if (user.role === 'superadmin') {
      // SuperAdmin voit toutes les directions
      query = `
        SELECT d.*, 
               COUNT(DISTINCT sd.id) as sous_directions_count,
               COUNT(DISTINCT s.id) as services_count,
               COUNT(DISTINCT u.id) as users_count
        FROM directions d
        LEFT JOIN sous_directions sd ON d.id = sd.direction_id
        LEFT JOIN services s ON sd.id = s.sous_direction_id
        LEFT JOIN users u ON d.id = u.direction_id
        GROUP BY d.id, d.name, d.description, d.created_at, d.updated_at
        ORDER BY d.name
      `;
    } else if (user.role === 'directeur') {
      // Directeur voit sa direction uniquement
      query = `
        SELECT d.*, 
               COUNT(DISTINCT sd.id) as sous_directions_count,
               COUNT(DISTINCT s.id) as services_count,
               COUNT(DISTINCT u.id) as users_count
        FROM directions d
        LEFT JOIN sous_directions sd ON d.id = sd.direction_id
        LEFT JOIN services s ON sd.id = s.sous_direction_id
        LEFT JOIN users u ON d.id = u.direction_id
        WHERE d.id = $1
        GROUP BY d.id, d.name, d.description, d.created_at, d.updated_at
        ORDER BY d.name
      `;
      params = [user.direction_id];
    } else {
      // Sous-directeur et autres voient leur direction
      query = `
        SELECT d.*, 
               COUNT(DISTINCT sd.id) as sous_directions_count,
               COUNT(DISTINCT s.id) as services_count,
               COUNT(DISTINCT u.id) as users_count
        FROM directions d
        LEFT JOIN sous_directions sd ON d.id = sd.direction_id
        LEFT JOIN services s ON sd.id = s.sous_direction_id
        LEFT JOIN users u ON d.id = u.direction_id
        WHERE d.id = $1
        GROUP BY d.id, d.name, d.description, d.created_at, d.updated_at
        ORDER BY d.name
      `;
      params = [user.direction_id];
    }

    const result = await pool.query(query, params);

    res.status(200).json({
      directions: result.rows,
      total: result.rows.length
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des directions:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la récupération des directions.' });
  }
};

/**
 * Obtenir toutes les sous-directions
 */
export const getAllSousDirections = async (req, res) => {
  const user = req.user;
  const { direction_id } = req.query;

  try {
    let query;
    let params = [];

    if (user.role === 'superadmin') {
      // SuperAdmin voit toutes les sous-directions
      if (direction_id) {
        query = `
          SELECT sd.*, d.name as direction_name,
                 COUNT(DISTINCT s.id) as services_count,
                 COUNT(DISTINCT u.id) as users_count
          FROM sous_directions sd
          LEFT JOIN directions d ON sd.direction_id = d.id
          LEFT JOIN services s ON sd.id = s.sous_direction_id
          LEFT JOIN users u ON sd.id = u.sous_direction_id
          WHERE sd.direction_id = $1
          GROUP BY sd.id, sd.name, sd.description, sd.direction_id, sd.created_at, sd.updated_at, d.name
          ORDER BY sd.name
        `;
        params = [direction_id];
      } else {
        query = `
          SELECT sd.*, d.name as direction_name,
                 COUNT(DISTINCT s.id) as services_count,
                 COUNT(DISTINCT u.id) as users_count
          FROM sous_directions sd
          LEFT JOIN directions d ON sd.direction_id = d.id
          LEFT JOIN services s ON sd.id = s.sous_direction_id
          LEFT JOIN users u ON sd.id = u.sous_direction_id
          GROUP BY sd.id, sd.name, sd.description, sd.direction_id, sd.created_at, sd.updated_at, d.name
          ORDER BY sd.name
        `;
      }
    } else if (user.role === 'directeur') {
      // Directeur voit les sous-directions de sa direction
      query = `
        SELECT sd.*, d.name as direction_name,
               COUNT(DISTINCT s.id) as services_count,
               COUNT(DISTINCT u.id) as users_count
        FROM sous_directions sd
        LEFT JOIN directions d ON sd.direction_id = d.id
        LEFT JOIN services s ON sd.id = s.sous_direction_id
        LEFT JOIN users u ON sd.id = u.sous_direction_id
        WHERE sd.direction_id = $1
        GROUP BY sd.id, sd.name, sd.description, sd.direction_id, sd.created_at, sd.updated_at, d.name
        ORDER BY sd.name
      `;
      params = [user.direction_id];
    } else if (user.role === 'sous_directeur') {
      // Sous-directeur voit sa sous-direction uniquement
      query = `
        SELECT sd.*, d.name as direction_name,
               COUNT(DISTINCT s.id) as services_count,
               COUNT(DISTINCT u.id) as users_count
        FROM sous_directions sd
        LEFT JOIN directions d ON sd.direction_id = d.id
        LEFT JOIN services s ON sd.id = s.sous_direction_id
        LEFT JOIN users u ON sd.id = u.sous_direction_id
        WHERE sd.id = $1
        GROUP BY sd.id, sd.name, sd.description, sd.direction_id, sd.created_at, sd.updated_at, d.name
        ORDER BY sd.name
      `;
      params = [user.sous_direction_id];
    } else {
      // Chef de service et cadre voient leur sous-direction
      query = `
        SELECT sd.*, d.name as direction_name,
               COUNT(DISTINCT s.id) as services_count,
               COUNT(DISTINCT u.id) as users_count
        FROM sous_directions sd
        LEFT JOIN directions d ON sd.direction_id = d.id
        LEFT JOIN services s ON sd.id = s.sous_direction_id
        LEFT JOIN users u ON sd.id = u.sous_direction_id
        WHERE sd.id = $1
        GROUP BY sd.id, sd.name, sd.description, sd.direction_id, sd.created_at, sd.updated_at, d.name
        ORDER BY sd.name
      `;
      params = [user.sous_direction_id];
    }

    const result = await pool.query(query, params);

    res.status(200).json({
      sousDirections: result.rows,
      total: result.rows.length
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des sous-directions:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la récupération des sous-directions.' });
  }
};

/**
 * Obtenir tous les services
 */
export const getAllServices = async (req, res) => {
  const user = req.user;
  const { sous_direction_id } = req.query;

  try {
    let query;
    let params = [];

    if (user.role === 'superadmin') {
      // SuperAdmin voit tous les services
      if (sous_direction_id) {
        query = `
          SELECT s.*, sd.name as sous_direction_name, d.name as direction_name,
                 COUNT(DISTINCT u.id) as users_count
          FROM services s
          LEFT JOIN sous_directions sd ON s.sous_direction_id = sd.id
          LEFT JOIN directions d ON sd.direction_id = d.id
          LEFT JOIN users u ON s.id = u.service_id
          WHERE s.sous_direction_id = $1
          GROUP BY s.id, s.name, s.description, s.sous_direction_id, s.created_at, s.updated_at, sd.name, d.name
          ORDER BY s.name
        `;
        params = [sous_direction_id];
      } else {
        query = `
          SELECT s.*, sd.name as sous_direction_name, d.name as direction_name,
                 COUNT(DISTINCT u.id) as users_count
          FROM services s
          LEFT JOIN sous_directions sd ON s.sous_direction_id = sd.id
          LEFT JOIN directions d ON sd.direction_id = d.id
          LEFT JOIN users u ON s.id = u.service_id
          GROUP BY s.id, s.name, s.description, s.sous_direction_id, s.created_at, s.updated_at, sd.name, d.name
          ORDER BY s.name
        `;
      }
    } else if (user.role === 'directeur') {
      // Directeur voit les services de sa direction
      query = `
        SELECT s.*, sd.name as sous_direction_name, d.name as direction_name,
               COUNT(DISTINCT u.id) as users_count
        FROM services s
        LEFT JOIN sous_directions sd ON s.sous_direction_id = sd.id
        LEFT JOIN directions d ON sd.direction_id = d.id
        LEFT JOIN users u ON s.id = u.service_id
        WHERE d.id = $1
        GROUP BY s.id, s.name, s.description, s.sous_direction_id, s.created_at, s.updated_at, sd.name, d.name
        ORDER BY s.name
      `;
      params = [user.direction_id];
    } else if (user.role === 'sous_directeur') {
      // Sous-directeur voit les services de sa sous-direction
      query = `
        SELECT s.*, sd.name as sous_direction_name, d.name as direction_name,
               COUNT(DISTINCT u.id) as users_count
        FROM services s
        LEFT JOIN sous_directions sd ON s.sous_direction_id = sd.id
        LEFT JOIN directions d ON sd.direction_id = d.id
        LEFT JOIN users u ON s.id = u.service_id
        WHERE sd.id = $1
        GROUP BY s.id, s.name, s.description, s.sous_direction_id, s.created_at, s.updated_at, sd.name, d.name
        ORDER BY s.name
      `;
      params = [user.sous_direction_id];
    } else {
      // Chef de service et cadre voient leur service
      query = `
        SELECT s.*, sd.name as sous_direction_name, d.name as direction_name,
               COUNT(DISTINCT u.id) as users_count
        FROM services s
        LEFT JOIN sous_directions sd ON s.sous_direction_id = sd.id
        LEFT JOIN directions d ON sd.direction_id = d.id
        LEFT JOIN users u ON s.id = u.service_id
        WHERE s.id = $1
        GROUP BY s.id, s.name, s.description, s.sous_direction_id, s.created_at, s.updated_at, sd.name, d.name
        ORDER BY s.name
      `;
      params = [user.service_id];
    }

    const result = await pool.query(query, params);

    res.status(200).json({
      services: result.rows,
      total: result.rows.length
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des services:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la récupération des services.' });
  }
};



/**
 * Obtenir une direction par ID
 */
export const getDirectionById = async (req, res) => {
  const { id } = req.params;
  const user = req.user;

  try {
    let query;
    let params = [id];

    if (user.role === 'superadmin') {
      // SuperAdmin peut voir toutes les directions
      query = `
        SELECT d.*, 
               COUNT(DISTINCT sd.id) as sous_directions_count,
               COUNT(DISTINCT s.id) as services_count,
               COUNT(DISTINCT u.id) as users_count
        FROM directions d
        LEFT JOIN sous_directions sd ON d.id = sd.direction_id
        LEFT JOIN services s ON sd.id = s.sous_direction_id
        LEFT JOIN users u ON d.id = u.direction_id
        WHERE d.id = $1
        GROUP BY d.id, d.name, d.description, d.created_at, d.updated_at
      `;
    } else {
      // Autres rôles ne peuvent voir que leur direction
      query = `
        SELECT d.*, 
               COUNT(DISTINCT sd.id) as sous_directions_count,
               COUNT(DISTINCT s.id) as services_count,
               COUNT(DISTINCT u.id) as users_count
        FROM directions d
        LEFT JOIN sous_directions sd ON d.id = sd.direction_id
        LEFT JOIN services s ON sd.id = s.sous_direction_id
        LEFT JOIN users u ON d.id = u.direction_id
        WHERE d.id = $1 AND d.id = $2
        GROUP BY d.id, d.name, d.description, d.created_at, d.updated_at
      `;
      params = [id, user.direction_id];
    }

    const result = await pool.query(query, params);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Direction non trouvée ou accès non autorisé.' });
    }

    res.status(200).json({
      direction: result.rows[0]
    });
  } catch (error) {
    console.error('Erreur lors de la récupération de la direction:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la récupération de la direction.' });
  }
};

/**
 * Obtenir une sous-direction par ID
 */
export const getSousDirectionById = async (req, res) => {
  const { id } = req.params;
  const user = req.user;

  try {
    let query;
    let params = [id];

    if (user.role === 'superadmin') {
      // SuperAdmin peut voir toutes les sous-directions
      query = `
        SELECT sd.*, d.name as direction_name,
               COUNT(DISTINCT s.id) as services_count,
               COUNT(DISTINCT u.id) as users_count
        FROM sous_directions sd
        LEFT JOIN directions d ON sd.direction_id = d.id
        LEFT JOIN services s ON sd.id = s.sous_direction_id
        LEFT JOIN users u ON sd.id = u.sous_direction_id
        WHERE sd.id = $1
        GROUP BY sd.id, sd.name, sd.description, sd.direction_id, sd.created_at, sd.updated_at, d.name
      `;
    } else if (user.role === 'directeur') {
      // Directeur peut voir les sous-directions de sa direction
      query = `
        SELECT sd.*, d.name as direction_name,
               COUNT(DISTINCT s.id) as services_count,
               COUNT(DISTINCT u.id) as users_count
        FROM sous_directions sd
        LEFT JOIN directions d ON sd.direction_id = d.id
        LEFT JOIN services s ON sd.id = s.sous_direction_id
        LEFT JOIN users u ON sd.id = u.sous_direction_id
        WHERE sd.id = $1 AND sd.direction_id = $2
        GROUP BY sd.id, sd.name, sd.description, sd.direction_id, sd.created_at, sd.updated_at, d.name
      `;
      params = [id, user.direction_id];
    } else {
      // Autres rôles ne peuvent voir que leur sous-direction
      query = `
        SELECT sd.*, d.name as direction_name,
               COUNT(DISTINCT s.id) as services_count,
               COUNT(DISTINCT u.id) as users_count
        FROM sous_directions sd
        LEFT JOIN directions d ON sd.direction_id = d.id
        LEFT JOIN services s ON sd.id = s.sous_direction_id
        LEFT JOIN users u ON sd.id = u.sous_direction_id
        WHERE sd.id = $1 AND sd.id = $2
        GROUP BY sd.id, sd.name, sd.description, sd.direction_id, sd.created_at, sd.updated_at, d.name
      `;
      params = [id, user.sous_direction_id];
    }

    const result = await pool.query(query, params);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Sous-direction non trouvée ou accès non autorisé.' });
    }

    res.status(200).json({
      sousDirection: result.rows[0]
    });
  } catch (error) {
    console.error('Erreur lors de la récupération de la sous-direction:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la récupération de la sous-direction.' });
  }
};

/**
 * Obtenir un service par ID
 */
export const getServiceById = async (req, res) => {
  const { id } = req.params;
  const user = req.user;

  try {
    let query;
    let params = [id];

    if (user.role === 'superadmin') {
      // SuperAdmin peut voir tous les services
      query = `
        SELECT s.*, sd.name as sous_direction_name, d.name as direction_name,
               COUNT(DISTINCT u.id) as users_count
        FROM services s
        LEFT JOIN sous_directions sd ON s.sous_direction_id = sd.id
        LEFT JOIN directions d ON sd.direction_id = d.id
        LEFT JOIN users u ON s.id = u.service_id
        WHERE s.id = $1
        GROUP BY s.id, s.name, s.description, s.sous_direction_id, s.created_at, s.updated_at, sd.name, d.name
      `;
    } else if (user.role === 'directeur') {
      // Directeur peut voir les services de sa direction
      query = `
        SELECT s.*, sd.name as sous_direction_name, d.name as direction_name,
               COUNT(DISTINCT u.id) as users_count
        FROM services s
        LEFT JOIN sous_directions sd ON s.sous_direction_id = sd.id
        LEFT JOIN directions d ON sd.direction_id = d.id
        LEFT JOIN users u ON s.id = u.service_id
        WHERE s.id = $1 AND d.id = $2
        GROUP BY s.id, s.name, s.description, s.sous_direction_id, s.created_at, s.updated_at, sd.name, d.name
      `;
      params = [id, user.direction_id];
    } else if (user.role === 'sous_directeur') {
      // Sous-directeur peut voir les services de sa sous-direction
      query = `
        SELECT s.*, sd.name as sous_direction_name, d.name as direction_name,
               COUNT(DISTINCT u.id) as users_count
        FROM services s
        LEFT JOIN sous_directions sd ON s.sous_direction_id = sd.id
        LEFT JOIN directions d ON sd.direction_id = d.id
        LEFT JOIN users u ON s.id = u.service_id
        WHERE s.id = $1 AND sd.id = $2
        GROUP BY s.id, s.name, s.description, s.sous_direction_id, s.created_at, s.updated_at, sd.name, d.name
      `;
      params = [id, user.sous_direction_id];
    } else {
      // Autres rôles ne peuvent voir que leur service
      query = `
        SELECT s.*, sd.name as sous_direction_name, d.name as direction_name,
               COUNT(DISTINCT u.id) as users_count
        FROM services s
        LEFT JOIN sous_directions sd ON s.sous_direction_id = sd.id
        LEFT JOIN directions d ON sd.direction_id = d.id
        LEFT JOIN users u ON s.id = u.service_id
        WHERE s.id = $1 AND s.id = $2
        GROUP BY s.id, s.name, s.description, s.sous_direction_id, s.created_at, s.updated_at, sd.name, d.name
      `;
      params = [id, user.service_id];
    }

    const result = await pool.query(query, params);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Service non trouvé ou accès non autorisé.' });
    }

    res.status(200).json({
      service: result.rows[0]
    });
  } catch (error) {
    console.error('Erreur lors de la récupération du service:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la récupération du service.' });
  }
};



/**
 * Mettre à jour une direction
 */
export const updateDirection = async (req, res) => {
  const { id } = req.params;
  const { name, description } = req.body;
  const user = req.user;

  try {
    // Validation des données
    if (!name || name.trim() === '') {
      return res.status(400).json({ message: 'Le nom de la direction est requis.' });
    }

    // Vérifier les permissions
    if (user.role !== 'superadmin') {
      return res.status(403).json({ message: 'Seul le superadmin peut modifier les directions.' });
    }

    // Vérifier si la direction existe
    const checkQuery = 'SELECT * FROM directions WHERE id = $1';
    const checkResult = await pool.query(checkQuery, [id]);

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ message: 'Direction non trouvée.' });
    }

    // Vérifier l'unicité du nom (sauf pour la direction actuelle)
    const uniqueQuery = 'SELECT id FROM directions WHERE name = $1 AND id != $2';
    const uniqueResult = await pool.query(uniqueQuery, [name.trim(), id]);

    if (uniqueResult.rows.length > 0) {
      return res.status(400).json({ message: 'Une direction avec ce nom existe déjà.' });
    }

    // Mettre à jour la direction
    const updateQuery = `
      UPDATE directions 
      SET name = $1, description = $2, updated_at = CURRENT_TIMESTAMP
      WHERE id = $3
      RETURNING *
    `;
    
    const result = await pool.query(updateQuery, [name.trim(), description || null, id]);

    res.status(200).json({
      message: 'Direction mise à jour avec succès.',
      direction: result.rows[0]
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour de la direction:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la mise à jour de la direction.' });
  }
};

/**
 * Mettre à jour une sous-direction
 */
export const updateSousDirection = async (req, res) => {
  const { id } = req.params;
  const { name, description } = req.body;
  const user = req.user;

  try {
    // Validation des données
    if (!name || name.trim() === '') {
      return res.status(400).json({ message: 'Le nom de la sous-direction est requis.' });
    }

    // Vérifier les permissions
    if (user.role === 'superadmin') {
      // SuperAdmin peut modifier toutes les sous-directions
    } else if (user.role === 'directeur') {
      // Directeur peut modifier les sous-directions de sa direction
      const checkDirectionQuery = `
        SELECT sd.* FROM sous_directions sd 
        WHERE sd.id = $1 AND sd.direction_id = $2
      `;
      const checkDirectionResult = await pool.query(checkDirectionQuery, [id, user.direction_id]);
      
      if (checkDirectionResult.rows.length === 0) {
        return res.status(403).json({ message: 'Accès refusé pour modifier cette sous-direction.' });
      }
    } else {
      return res.status(403).json({ message: 'Accès refusé pour modifier les sous-directions.' });
    }

    // Vérifier si la sous-direction existe
    const checkQuery = 'SELECT * FROM sous_directions WHERE id = $1';
    const checkResult = await pool.query(checkQuery, [id]);

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ message: 'Sous-direction non trouvée.' });
    }

    // Vérifier l'unicité du nom dans la même direction
    const uniqueQuery = `
      SELECT id FROM sous_directions 
      WHERE name = $1 AND direction_id = $2 AND id != $3
    `;
    const uniqueResult = await pool.query(uniqueQuery, [name.trim(), checkResult.rows[0].direction_id, id]);

    if (uniqueResult.rows.length > 0) {
      return res.status(400).json({ message: 'Une sous-direction avec ce nom existe déjà dans cette direction.' });
    }

    // Mettre à jour la sous-direction
    const updateQuery = `
      UPDATE sous_directions 
      SET name = $1, description = $2, updated_at = CURRENT_TIMESTAMP
      WHERE id = $3
      RETURNING *
    `;
    
    const result = await pool.query(updateQuery, [name.trim(), description || null, id]);

    res.status(200).json({
      message: 'Sous-direction mise à jour avec succès.',
      sousDirection: result.rows[0]
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour de la sous-direction:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la mise à jour de la sous-direction.' });
  }
};

/**
 * Mettre à jour un service
 */
export const updateService = async (req, res) => {
  const { id } = req.params;
  const { name, description } = req.body;
  const user = req.user;

  try {
    // Validation des données
    if (!name || name.trim() === '') {
      return res.status(400).json({ message: 'Le nom du service est requis.' });
    }

    // Vérifier les permissions
    if (user.role === 'superadmin') {
      // SuperAdmin peut modifier tous les services
    } else if (user.role === 'directeur') {
      // Directeur peut modifier les services de sa direction
      const checkDirectionQuery = `
        SELECT s.* FROM services s 
        JOIN sous_directions sd ON s.sous_direction_id = sd.id
        WHERE s.id = $1 AND sd.direction_id = $2
      `;
      const checkDirectionResult = await pool.query(checkDirectionQuery, [id, user.direction_id]);
      
      if (checkDirectionResult.rows.length === 0) {
        return res.status(403).json({ message: 'Accès refusé pour modifier ce service.' });
      }
    } else if (user.role === 'sous_directeur') {
      // Sous-directeur peut modifier les services de sa sous-direction
      const checkSousDirectionQuery = `
        SELECT s.* FROM services s 
        WHERE s.id = $1 AND s.sous_direction_id = $2
      `;
      const checkSousDirectionResult = await pool.query(checkSousDirectionQuery, [id, user.sous_direction_id]);
      
      if (checkSousDirectionResult.rows.length === 0) {
        return res.status(403).json({ message: 'Accès refusé pour modifier ce service.' });
      }
    } else {
      return res.status(403).json({ message: 'Accès refusé pour modifier les services.' });
    }

    // Vérifier si le service existe
    const checkQuery = 'SELECT * FROM services WHERE id = $1';
    const checkResult = await pool.query(checkQuery, [id]);

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ message: 'Service non trouvé.' });
    }

    // Vérifier l'unicité du nom dans la même sous-direction
    const uniqueQuery = `
      SELECT id FROM services 
      WHERE name = $1 AND sous_direction_id = $2 AND id != $3
    `;
    const uniqueResult = await pool.query(uniqueQuery, [name.trim(), checkResult.rows[0].sous_direction_id, id]);

    if (uniqueResult.rows.length > 0) {
      return res.status(400).json({ message: 'Un service avec ce nom existe déjà dans cette sous-direction.' });
    }

    // Mettre à jour le service
    const updateQuery = `
      UPDATE services 
      SET name = $1, description = $2, updated_at = CURRENT_TIMESTAMP
      WHERE id = $3
      RETURNING *
    `;
    
    const result = await pool.query(updateQuery, [name.trim(), description || null, id]);

    res.status(200).json({
      message: 'Service mis à jour avec succès.',
      service: result.rows[0]
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour du service:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la mise à jour du service.' });
  }
};

/**
 * Supprimer un service (SuperAdmin uniquement)
 */
export const deleteService = async (req, res) => {
  const { serviceId } = req.params;

  try {
    // Vérifier si le service existe
    const checkServiceQuery = 'SELECT * FROM services WHERE id = $1';
    const serviceResult = await pool.query(checkServiceQuery, [serviceId]);

    if (serviceResult.rows.length === 0) {
      return res.status(404).json({ message: 'Service non trouvé.' });
    }

    // Vérifier s'il y a des utilisateurs dans ce service
    const checkUsersQuery = 'SELECT COUNT(*) as count FROM users WHERE service_id = $1 OR sous_direction_id = $1';
    const usersResult = await pool.query(checkUsersQuery, [serviceId]);

    if (usersResult.rows[0].count > 0) {
      return res.status(400).json({ 
        message: 'Impossible de supprimer ce service car il contient des utilisateurs.' 
      });
    }

    // Vérifier s'il y a des sous-services
    const checkSubServicesQuery = 'SELECT COUNT(*) as count FROM services WHERE parent_service_id = $1';
    const subServicesResult = await pool.query(checkSubServicesQuery, [serviceId]);

    if (subServicesResult.rows[0].count > 0) {
      return res.status(400).json({ 
        message: 'Impossible de supprimer ce service car il contient des sous-services.' 
      });
    }

    // Supprimer le service
    const deleteQuery = 'DELETE FROM services WHERE id = $1';
    await pool.query(deleteQuery, [serviceId]);

    res.status(200).json({
      message: 'Service supprimé avec succès'
    });
  } catch (error) {
    console.error('Erreur lors de la suppression du service:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la suppression du service.' });
  }
};

/**
 * Obtenir la hiérarchie complète des services
 */
export const getServiceHierarchy = async (req, res) => {
  const user = req.user;

  try {
    let query;
    let params = [];

    if (user.role === 'superadmin') {
      // SuperAdmin voit toute la hiérarchie
      query = `
        WITH RECURSIVE service_hierarchy AS (
          -- Services principaux
          SELECT s.id, s.name, s.description, s.parent_service_id, s.service_type, 
                 0 as level, ARRAY[s.id] as path, s.name as root_service
          FROM services s
          WHERE s.parent_service_id IS NULL
          
          UNION ALL
          
          -- Sous-services
          SELECT s.id, s.name, s.description, s.parent_service_id, s.service_type,
                 sh.level + 1, sh.path || s.id, sh.root_service
          FROM services s
          INNER JOIN service_hierarchy sh ON s.parent_service_id = sh.id
        )
        SELECT sh.*, 
               COUNT(u.id) as user_count,
               json_agg(
                 json_build_object(
                   'id', u.id,
                   'name', u.name,
                   'email', u.email,
                   'role', u.role
                 ) ORDER BY u.role, u.name
               ) FILTER (WHERE u.id IS NOT NULL) as users
        FROM service_hierarchy sh
        LEFT JOIN users u ON (u.service_id = sh.id OR u.sous_direction_id = sh.id)
        GROUP BY sh.id, sh.name, sh.description, sh.parent_service_id, sh.service_type, sh.level, sh.path, sh.root_service
        ORDER BY sh.root_service, sh.level, sh.name
      `;
    } else {
      // Autres rôles voient leur hiérarchie
      query = `
        WITH RECURSIVE service_hierarchy AS (
          -- Service de l'utilisateur
          SELECT s.id, s.name, s.description, s.parent_service_id, s.service_type, 
                 0 as level, ARRAY[s.id] as path, s.name as root_service
          FROM services s
          WHERE s.id = $1
          
          UNION ALL
          
          -- Sous-services du service de l'utilisateur
          SELECT s.id, s.name, s.description, s.parent_service_id, s.service_type,
                 sh.level + 1, sh.path || s.id, sh.root_service
          FROM services s
          INNER JOIN service_hierarchy sh ON s.parent_service_id = sh.id
        )
        SELECT sh.*, 
               COUNT(u.id) as user_count,
               json_agg(
                 json_build_object(
                   'id', u.id,
                   'name', u.name,
                   'email', u.email,
                   'role', u.role
                 ) ORDER BY u.role, u.name
               ) FILTER (WHERE u.id IS NOT NULL) as users
        FROM service_hierarchy sh
        LEFT JOIN users u ON (u.service_id = sh.id OR u.sous_direction_id = sh.id)
        GROUP BY sh.id, sh.name, sh.description, sh.parent_service_id, sh.service_type, sh.level, sh.path, sh.root_service
        ORDER BY sh.level, sh.name
      `;
      params = [user.service_id];
    }

    const result = await pool.query(query, params);

    res.status(200).json({
      hierarchy: result.rows
    });
  } catch (error) {
    console.error('Erreur lors de la récupération de la hiérarchie:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la récupération de la hiérarchie.' });
  }
};