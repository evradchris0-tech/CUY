import pool from '../config/db.js';

/**
 * Récupérer tous les services
 */
export const getAllServices = async (req, res) => {
  try {
    const query = 'SELECT * FROM services ORDER BY name ASC';
    const result = await pool.query(query);

    res.status(200).json({
      services: result.rows
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des services:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la récupération des services.' });
  }
};

/**
 * Récupérer un service par son ID
 */
export const getServiceById = async (req, res) => {
  const serviceId = req.params.id;

  try {
    const query = 'SELECT * FROM services WHERE id = $1';
    const result = await pool.query(query, [serviceId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Service non trouvé.' });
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
 * Créer un nouveau service
 */
export const createService = async (req, res) => {
  const { name, description } = req.body;
  const userRole = req.user.role;

  // Seuls les directeurs peuvent créer des services
  if (userRole !== 'directeur') {
    return res.status(403).json({ message: 'Accès non autorisé. Seuls les directeurs peuvent créer des services.' });
  }

  if (!name) {
    return res.status(400).json({ message: 'Le nom du service est requis.' });
  }

  try {
    // Vérifier si un service avec ce nom existe déjà
    const checkQuery = 'SELECT * FROM services WHERE name = $1';
    const checkResult = await pool.query(checkQuery, [name]);

    if (checkResult.rows.length > 0) {
      return res.status(400).json({ message: 'Un service avec ce nom existe déjà.' });
    }

    const insertQuery = `
      INSERT INTO services (name, description)
      VALUES ($1, $2)
      RETURNING *
    `;
    const result = await pool.query(insertQuery, [name, description]);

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
 * Mettre à jour un service
 */
export const updateService = async (req, res) => {
  const serviceId = req.params.id;
  const { name, description } = req.body;
  const userRole = req.user.role;

  // Seuls les directeurs peuvent modifier des services
  if (userRole !== 'directeur') {
    return res.status(403).json({ message: 'Accès non autorisé. Seuls les directeurs peuvent modifier des services.' });
  }

  if (!name) {
    return res.status(400).json({ message: 'Le nom du service est requis.' });
  }

  try {
    // Vérifier si le service existe
    const checkServiceQuery = 'SELECT * FROM services WHERE id = $1';
    const serviceResult = await pool.query(checkServiceQuery, [serviceId]);

    if (serviceResult.rows.length === 0) {
      return res.status(404).json({ message: 'Service non trouvé.' });
    }

    // Vérifier si un autre service avec ce nom existe déjà
    const checkNameQuery = 'SELECT * FROM services WHERE name = $1 AND id != $2';
    const nameResult = await pool.query(checkNameQuery, [name, serviceId]);

    if (nameResult.rows.length > 0) {
      return res.status(400).json({ message: 'Un autre service avec ce nom existe déjà.' });
    }

    const updateQuery = `
      UPDATE services
      SET name = $1, description = $2
      WHERE id = $3
      RETURNING *
    `;
    const result = await pool.query(updateQuery, [name, description, serviceId]);

    res.status(200).json({
      message: 'Service mis à jour avec succès',
      service: result.rows[0]
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour du service:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la mise à jour du service.' });
  }
};

/**
 * Supprimer un service
 */
export const deleteService = async (req, res) => {
  const serviceId = req.params.id;
  const userRole = req.user.role;

  // Seuls les directeurs peuvent supprimer des services
  if (userRole !== 'directeur') {
    return res.status(403).json({ message: 'Accès non autorisé. Seuls les directeurs peuvent supprimer des services.' });
  }

  try {
    // Vérifier si le service existe
    const checkServiceQuery = 'SELECT * FROM services WHERE id = $1';
    const serviceResult = await pool.query(checkServiceQuery, [serviceId]);

    if (serviceResult.rows.length === 0) {
      return res.status(404).json({ message: 'Service non trouvé.' });
    }

    // Vérifier si des utilisateurs sont associés à ce service
    const checkUsersQuery = 'SELECT COUNT(*) FROM users WHERE service_id = $1';
    const usersResult = await pool.query(checkUsersQuery, [serviceId]);

    if (parseInt(usersResult.rows[0].count) > 0) {
      return res.status(400).json({ 
        message: 'Impossible de supprimer ce service car des utilisateurs y sont associés.'
      });
    }

    const deleteQuery = 'DELETE FROM services WHERE id = $1 RETURNING *';
    const result = await pool.query(deleteQuery, [serviceId]);

    res.status(200).json({
      message: 'Service supprimé avec succès',
      service: result.rows[0]
    });
  } catch (error) {
    console.error('Erreur lors de la suppression du service:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la suppression du service.' });
  }
};