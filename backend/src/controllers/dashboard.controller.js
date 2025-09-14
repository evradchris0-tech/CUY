import pool from '../config/db.js';

/**
 * Obtenir les statistiques du dashboard pour un utilisateur
 */
export const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;
    
    let stats = {};
    
    if (userRole === 'superadmin') {
      // Statistiques pour superadmin - toutes les données
      const demandesStats = await pool.query(`
        SELECT 
          COUNT(*) as total,
          COUNT(CASE WHEN status = 'En attente' THEN 1 END) as en_attente,
          COUNT(CASE WHEN status = 'En cours' THEN 1 END) as en_cours,
          COUNT(CASE WHEN status = 'Terminé' THEN 1 END) as terminees
        FROM demandes
      `);
      
      const tachesStats = await pool.query(`
        SELECT 
          COUNT(*) as total,
          COUNT(CASE WHEN status = 'notStarted' THEN 1 END) as non_commencees,
          COUNT(CASE WHEN status = 'inProgress' THEN 1 END) as en_cours,
          COUNT(CASE WHEN status = 'completed' THEN 1 END) as terminees
        FROM tasks t
        JOIN users u ON t.user_id = u.id
        WHERE u.direction_id = (SELECT direction_id FROM users WHERE id = $1)
      `, [userId]);
      
      const usersStats = await pool.query(`
        SELECT COUNT(*) as total_users
        FROM users
        WHERE direction_id = (SELECT direction_id FROM users WHERE id = $1)
      `, [userId]);
      
      stats = {
        demandes: demandesStats.rows[0],
        taches: tachesStats.rows[0],
        users: usersStats.rows[0]
      };
    } else if (userRole === 'directeur') {
      // Statistiques pour directeur - données de sa direction
      const demandesStats = await pool.query(`
        SELECT 
          COUNT(*) as total,
          COUNT(CASE WHEN status = 'En attente' THEN 1 END) as en_attente,
          COUNT(CASE WHEN status = 'En cours' THEN 1 END) as en_cours,
          COUNT(CASE WHEN status = 'Terminé' THEN 1 END) as terminees
        FROM demandes
        WHERE direction_id = (SELECT direction_id FROM users WHERE id = $1)
      `, [userId]);
      
      const tachesStats = await pool.query(`
        SELECT 
          COUNT(*) as total,
          COUNT(CASE WHEN status = 'notStarted' THEN 1 END) as non_commencees,
          COUNT(CASE WHEN status = 'inProgress' THEN 1 END) as en_cours,
          COUNT(CASE WHEN status = 'completed' THEN 1 END) as terminees
        FROM tasks t
        JOIN users u ON t.user_id = u.id
        WHERE u.direction_id = (SELECT direction_id FROM users WHERE id = $1)
      `, [userId]);
      
      const usersStats = await pool.query(`
        SELECT COUNT(*) as total_users
        FROM users
        WHERE direction_id = (SELECT direction_id FROM users WHERE id = $1)
      `, [userId]);
      
      stats = {
        demandes: demandesStats.rows[0],
        taches: tachesStats.rows[0],
        users: usersStats.rows[0]
      };
    } else if (userRole === 'sous_directeur') {
      // Statistiques pour sous-directeur - données de sa sous-direction
      const demandesStats = await pool.query(`
        SELECT 
          COUNT(*) as total,
          COUNT(CASE WHEN status = 'En attente' THEN 1 END) as en_attente,
          COUNT(CASE WHEN status = 'En cours' THEN 1 END) as en_cours,
          COUNT(CASE WHEN status = 'Terminé' THEN 1 END) as terminees
        FROM demandes
        WHERE sous_direction_id = (SELECT sous_direction_id FROM users WHERE id = $1)
      `, [userId]);
      
      const tachesStats = await pool.query(`
        SELECT 
          COUNT(*) as total,
          COUNT(CASE WHEN status = 'notStarted' THEN 1 END) as non_commencees,
          COUNT(CASE WHEN status = 'inProgress' THEN 1 END) as en_cours,
          COUNT(CASE WHEN status = 'completed' THEN 1 END) as terminees
        FROM tasks t
        JOIN users u ON t.user_id = u.id
        WHERE u.sous_direction_id = (SELECT sous_direction_id FROM users WHERE id = $1)
      `, [userId]);
      
      const usersStats = await pool.query(`
        SELECT COUNT(*) as total_users
        FROM users
        WHERE sous_direction_id = (SELECT sous_direction_id FROM users WHERE id = $1)
      `, [userId]);
      
      stats = {
        demandes: demandesStats.rows[0],
        taches: tachesStats.rows[0],
        users: usersStats.rows[0]
      };
    } else if (userRole === 'chef_service') {
      // Statistiques pour chef de service - données de son service
      const demandesStats = await pool.query(`
        SELECT 
          COUNT(*) as total,
          COUNT(CASE WHEN status = 'En attente' THEN 1 END) as en_attente,
          COUNT(CASE WHEN status = 'En cours' THEN 1 END) as en_cours,
          COUNT(CASE WHEN status = 'Terminé' THEN 1 END) as terminees
        FROM demandes
        WHERE service_id = (SELECT service_id FROM users WHERE id = $1)
      `, [userId]);
      
      const tachesStats = await pool.query(`
        SELECT 
          COUNT(*) as total,
          COUNT(CASE WHEN status = 'notStarted' THEN 1 END) as non_commencees,
          COUNT(CASE WHEN status = 'inProgress' THEN 1 END) as en_cours,
          COUNT(CASE WHEN status = 'completed' THEN 1 END) as terminees
        FROM tasks t
        JOIN users u ON t.user_id = u.id
        WHERE u.service_id = (SELECT service_id FROM users WHERE id = $1)
      `, [userId]);
      
      const usersStats = await pool.query(`
        SELECT COUNT(*) as total_users
        FROM users
        WHERE service_id = (SELECT service_id FROM users WHERE id = $1)
      `, [userId]);
      
      stats = {
        demandes: demandesStats.rows[0],
        taches: tachesStats.rows[0],
        users: usersStats.rows[0]
      };
    } else if (userRole === 'cadre') {
      // Statistiques pour cadre - données de son service
      const demandesStats = await pool.query(`
        SELECT 
          COUNT(*) as total,
          COUNT(CASE WHEN status = 'En attente' THEN 1 END) as en_attente,
          COUNT(CASE WHEN status = 'En cours' THEN 1 END) as en_cours,
          COUNT(CASE WHEN status = 'Terminé' THEN 1 END) as terminees
        FROM demandes
        WHERE service_id = (SELECT service_id FROM users WHERE id = $1) OR user_id = $1 OR assigned_to = $1
      `, [userId]);
      
      const tachesStats = await pool.query(`
        SELECT 
          COUNT(*) as total,
          COUNT(CASE WHEN status = 'notStarted' THEN 1 END) as non_commencees,
          COUNT(CASE WHEN status = 'inProgress' THEN 1 END) as en_cours,
          COUNT(CASE WHEN status = 'completed' THEN 1 END) as terminees
        FROM tasks
        WHERE user_id = $1 OR created_by = $1
      `, [userId]);
      
      const usersStats = await pool.query(`
        SELECT COUNT(*) as total_users
        FROM users
        WHERE service_id = (SELECT service_id FROM users WHERE id = $1)
      `, [userId]);
      
      stats = {
        demandes: demandesStats.rows[0],
        taches: tachesStats.rows[0],
        users: usersStats.rows[0]
      };
    } else {
      // Statistiques pour utilisateurs normaux - seulement leurs données
      const demandesStats = await pool.query(`
        SELECT 
          COUNT(*) as total,
          COUNT(CASE WHEN status = 'En attente' THEN 1 END) as en_attente,
          COUNT(CASE WHEN status = 'En cours' THEN 1 END) as en_cours,
          COUNT(CASE WHEN status = 'Terminé' THEN 1 END) as terminees
        FROM demandes
        WHERE user_id = $1 OR assigned_to = $1
      `, [userId]);
      
      const tachesStats = await pool.query(`
        SELECT 
          COUNT(*) as total,
          COUNT(CASE WHEN status = 'notStarted' THEN 1 END) as non_commencees,
          COUNT(CASE WHEN status = 'inProgress' THEN 1 END) as en_cours,
          COUNT(CASE WHEN status = 'completed' THEN 1 END) as terminees
        FROM tasks
        WHERE user_id = $1 OR created_by = $1
      `, [userId]);
      
      stats = {
        demandes: demandesStats.rows[0],
        taches: tachesStats.rows[0]
      };
    }
    
    res.json(stats);
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Obtenir les demandes récentes pour le dashboard
 */
export const getRecentDemandes = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;
    const limit = req.query.limit || 5;
    
    let query;
    let params = [limit];
    
    if (userRole === 'superadmin') {
      query = `
        SELECT d.*, u.name as user_name, dir.name as direction_name, sd.name as sous_direction_name, s.name as service_name
        FROM demandes d
        LEFT JOIN users u ON d.user_id = u.id
        LEFT JOIN directions dir ON d.direction_id = dir.id
        LEFT JOIN sous_directions sd ON d.sous_direction_id = sd.id
        LEFT JOIN services s ON d.service_id = s.id
        ORDER BY d.submission_date DESC
        LIMIT $1
      `;
    } else if (userRole === 'directeur') {
      query = `
        SELECT d.*, u.name as user_name, dir.name as direction_name, sd.name as sous_direction_name, s.name as service_name
        FROM demandes d
        LEFT JOIN users u ON d.user_id = u.id
        LEFT JOIN directions dir ON d.direction_id = dir.id
        LEFT JOIN sous_directions sd ON d.sous_direction_id = sd.id
        LEFT JOIN services s ON d.service_id = s.id
        WHERE d.direction_id = (SELECT direction_id FROM users WHERE id = $2)
        ORDER BY d.submission_date DESC
        LIMIT $1
      `;
      params = [limit, userId];
    } else if (userRole === 'sous_directeur') {
      query = `
        SELECT d.*, u.name as user_name, dir.name as direction_name, sd.name as sous_direction_name, s.name as service_name
        FROM demandes d
        LEFT JOIN users u ON d.user_id = u.id
        LEFT JOIN directions dir ON d.direction_id = dir.id
        LEFT JOIN sous_directions sd ON d.sous_direction_id = sd.id
        LEFT JOIN services s ON d.service_id = s.id
        WHERE d.sous_direction_id = (SELECT sous_direction_id FROM users WHERE id = $2)
        ORDER BY d.submission_date DESC
        LIMIT $1
      `;
      params = [limit, userId];
    } else if (userRole === 'chef_service') {
      query = `
        SELECT d.*, u.name as user_name, dir.name as direction_name, sd.name as sous_direction_name, s.name as service_name
        FROM demandes d
        LEFT JOIN users u ON d.user_id = u.id
        LEFT JOIN directions dir ON d.direction_id = dir.id
        LEFT JOIN sous_directions sd ON d.sous_direction_id = sd.id
        LEFT JOIN services s ON d.service_id = s.id
        WHERE d.service_id = (SELECT service_id FROM users WHERE id = $2)
        ORDER BY d.submission_date DESC
        LIMIT $1
      `;
      params = [limit, userId];
    } else if (userRole === 'cadre') {
      query = `
        SELECT d.*, u.name as user_name, dir.name as direction_name, sd.name as sous_direction_name, s.name as service_name
        FROM demandes d
        LEFT JOIN users u ON d.user_id = u.id
        LEFT JOIN directions dir ON d.direction_id = dir.id
        LEFT JOIN sous_directions sd ON d.sous_direction_id = sd.id
        LEFT JOIN services s ON d.service_id = s.id
        WHERE d.service_id = (SELECT service_id FROM users WHERE id = $2) OR d.user_id = $2 OR d.assigned_to = $2
        ORDER BY d.submission_date DESC
        LIMIT $1
      `;
      params = [limit, userId];
    } else {
      query = `
        SELECT d.*, u.name as user_name, dir.name as direction_name, sd.name as sous_direction_name, s.name as service_name
        FROM demandes d
        LEFT JOIN users u ON d.user_id = u.id
        LEFT JOIN directions dir ON d.direction_id = dir.id
        LEFT JOIN sous_directions sd ON d.sous_direction_id = sd.id
        LEFT JOIN services s ON d.service_id = s.id
        WHERE d.user_id = $2 OR d.assigned_to = $2
        ORDER BY d.submission_date DESC
        LIMIT $1
      `;
      params = [limit, userId];
    }
    
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Erreur lors de la récupération des demandes récentes:', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Obtenir les tâches récentes pour le dashboard
 */
export const getRecentTasks = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;
    const limit = req.query.limit || 5;
    
    let query;
    let params = [limit];
    
    if (userRole === 'superadmin') {
      query = `
        SELECT t.*, u.name as assigned_to_name
        FROM tasks t
        LEFT JOIN users u ON t.user_id = u.id
        ORDER BY t.created_at DESC
        LIMIT $1
      `;
    } else if (userRole === 'directeur') {
      query = `
        SELECT t.*, u.name as assigned_to_name
        FROM tasks t
        LEFT JOIN users u ON t.user_id = u.id
        WHERE u.direction_id = (SELECT direction_id FROM users WHERE id = $2)
        ORDER BY t.created_at DESC
        LIMIT $1
      `;
      params = [limit, userId];
    } else if (userRole === 'sous_directeur') {
      query = `
        SELECT t.*, u.name as assigned_to_name
        FROM tasks t
        LEFT JOIN users u ON t.user_id = u.id
        WHERE u.sous_direction_id = (SELECT sous_direction_id FROM users WHERE id = $2)
        ORDER BY t.created_at DESC
        LIMIT $1
      `;
      params = [limit, userId];
    } else if (userRole === 'chef_service') {
      query = `
        SELECT t.*, u.name as assigned_to_name
        FROM tasks t
        LEFT JOIN users u ON t.user_id = u.id
        WHERE u.service_id = (SELECT service_id FROM users WHERE id = $2)
        ORDER BY t.created_at DESC
        LIMIT $1
      `;
      params = [limit, userId];
    } else if (userRole === 'cadre') {
      query = `
        SELECT t.*, u.name as assigned_to_name
        FROM tasks t
        LEFT JOIN users u ON t.user_id = u.id
        WHERE t.user_id = $2 OR t.created_by = $2
        ORDER BY t.created_at DESC
        LIMIT $1
      `;
      params = [limit, userId];
    } else {
      query = `
        SELECT t.*, u.name as assigned_to_name
        FROM tasks t
        LEFT JOIN users u ON t.user_id = u.id
        WHERE t.user_id = $2 OR t.created_by = $2
        ORDER BY t.created_at DESC
        LIMIT $1
      `;
      params = [limit, userId];
    }
    
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Erreur lors de la récupération des tâches récentes:', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Obtenir les activités récentes pour le dashboard
 */
export const getRecentActivities = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;
    const limit = req.query.limit || 10;
    
    let activities = [];
    
    if (userRole === 'directeur' || userRole === 'superadmin') {
      // Directeur/SuperAdmin voit toutes les activités
      const demandesActivities = await pool.query(`
        SELECT 
          'demande' as type,
          d.id,
          d.subject as title,
          d.status,
          d.last_update as date,
          u.name as user_name
        FROM demandes d
        LEFT JOIN users u ON d.user_id = u.id
        ORDER BY d.last_update DESC
        LIMIT $1
      `, [Math.ceil(limit / 2)]);
      
      const tachesActivities = await pool.query(`
        SELECT 
          'tache' as type,
          t.id,
          t.title,
          t.status,
          t.updated_at as date,
          u.name as user_name
        FROM tasks t
        LEFT JOIN users u ON t.user_id = u.id
        ORDER BY t.updated_at DESC
        LIMIT $1
      `, [Math.ceil(limit / 2)]);
      
      activities = [...demandesActivities.rows, ...tachesActivities.rows];
    } else if (userRole === 'sous_directeur') {
      // Sous-directeur voit les activités de sa sous-direction
      const demandesActivities = await pool.query(`
        SELECT 
          'demande' as type,
          d.id,
          d.subject as title,
          d.status,
          d.last_update as date,
          u.name as user_name
        FROM demandes d
        LEFT JOIN users u ON d.user_id = u.id
        WHERE d.sous_direction_id = (SELECT sous_direction_id FROM users WHERE id = $2)
        ORDER BY d.last_update DESC
        LIMIT $1
      `, [Math.ceil(limit / 2), userId]);
      
      const tachesActivities = await pool.query(`
        SELECT 
          'tache' as type,
          t.id,
          t.title,
          t.status,
          t.updated_at as date,
          u.name as user_name
        FROM tasks t
        LEFT JOIN users u ON t.user_id = u.id
        WHERE u.sous_direction_id = (SELECT sous_direction_id FROM users WHERE id = $2)
        ORDER BY t.updated_at DESC
        LIMIT $1
      `, [Math.ceil(limit / 2), userId]);
      
      activities = [...demandesActivities.rows, ...tachesActivities.rows];
    } else if (userRole === 'chef_service') {
      // Chef de service voit les activités de son service
      const demandesActivities = await pool.query(`
        SELECT 
          'demande' as type,
          d.id,
          d.subject as title,
          d.status,
          d.last_update as date,
          u.name as user_name
        FROM demandes d
        LEFT JOIN users u ON d.user_id = u.id
        WHERE d.service_id = (SELECT service_id FROM users WHERE id = $2)
        ORDER BY d.last_update DESC
        LIMIT $1
      `, [Math.ceil(limit / 2), userId]);
      
      const tachesActivities = await pool.query(`
        SELECT 
          'tache' as type,
          t.id,
          t.title,
          t.status,
          t.updated_at as date,
          u.name as user_name
        FROM tasks t
        LEFT JOIN users u ON t.user_id = u.id
        WHERE u.service_id = (SELECT service_id FROM users WHERE id = $2)
        ORDER BY t.updated_at DESC
        LIMIT $1
      `, [Math.ceil(limit / 2), userId]);
      
      activities = [...demandesActivities.rows, ...tachesActivities.rows];
    } else {
      // Utilisateurs voient seulement leurs activités
      const demandesActivities = await pool.query(`
        SELECT 
          'demande' as type,
          d.id,
          d.subject as title,
          d.status,
          d.last_update as date,
          u.name as user_name
        FROM demandes d
        LEFT JOIN users u ON d.user_id = u.id
        WHERE d.user_id = $2 OR d.assigned_to = $2
        ORDER BY d.last_update DESC
        LIMIT $1
      `, [Math.ceil(limit / 2), userId]);
      
      const tachesActivities = await pool.query(`
        SELECT 
          'tache' as type,
          t.id,
          t.title,
          t.status,
          t.updated_at as date,
          u.name as user_name
        FROM tasks t
        LEFT JOIN users u ON t.user_id = u.id
        WHERE t.user_id = $2 OR t.created_by = $2
        ORDER BY t.updated_at DESC
        LIMIT $1
      `, [Math.ceil(limit / 2), userId]);
      
      activities = [...demandesActivities.rows, ...tachesActivities.rows];
    }
    
    // Trier par date et limiter
    activities.sort((a, b) => new Date(b.date) - new Date(a.date));
    activities = activities.slice(0, limit);
    
    res.json(activities);
  } catch (error) {
    console.error('Erreur lors de la récupération des activités récentes:', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Obtenir les données de performance mensuelles pour le dashboard admin
 */
export const getPerformanceData = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;
    
    // Seuls les directeurs, sous-directeurs, chefs de service et superadmins peuvent accéder aux données de performance
    if (!['directeur', 'sous_directeur', 'chef_service', 'superadmin'].includes(userRole)) {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }
    
    const months = req.query.months || 6; // Par défaut, 6 derniers mois
    
    // Obtenir les données des 6 derniers mois
    const performanceQuery = `
      WITH months AS (
        SELECT 
          DATE_TRUNC('month', CURRENT_DATE - INTERVAL '${months-1} months' + INTERVAL '1 month' * i) as month_date,
          TO_CHAR(CURRENT_DATE - INTERVAL '${months-1} months' + INTERVAL '1 month' * i, 'Mon') as month_name
        FROM generate_series(0, ${months-1}) as i
      ),
      task_stats AS (
        SELECT 
          DATE_TRUNC('month', created_at) as month_date,
          COUNT(*) as total_tasks,
          COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_tasks
        FROM tasks 
        WHERE created_at >= CURRENT_DATE - INTERVAL '${months} months'
        GROUP BY DATE_TRUNC('month', created_at)
      ),
      demande_stats AS (
        SELECT 
          DATE_TRUNC('month', submission_date) as month_date,
          COUNT(*) as total_demandes,
          COUNT(CASE WHEN status = 'Terminé' THEN 1 END) as completed_demandes
        FROM demandes 
        WHERE submission_date >= CURRENT_DATE - INTERVAL '${months} months'
        GROUP BY DATE_TRUNC('month', submission_date)
      )
      SELECT 
        m.month_name as name,
        COALESCE(t.completed_tasks, 0) as tasks,
        COALESCE(d.completed_demandes, 0) as demandes,
        COALESCE(t.total_tasks, 0) as total_tasks,
        COALESCE(d.total_demandes, 0) as total_demandes
      FROM months m
      LEFT JOIN task_stats t ON m.month_date = t.month_date
      LEFT JOIN demande_stats d ON m.month_date = d.month_date
      ORDER BY m.month_date
    `;
    
    // Requête simplifiée pour PostgreSQL
    const simpleQuery = `
      SELECT 
        TO_CHAR(DATE_TRUNC('month', t.month_date), 'Mon') as name,
        COALESCE(SUM(t.completed_tasks), 0) as tasks,
        COALESCE(SUM(d.completed_demandes), 0) as demandes
      FROM (
        SELECT 
          DATE_TRUNC('month', created_at) as month_date,
          COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_tasks
        FROM tasks 
        WHERE created_at >= CURRENT_DATE - INTERVAL '6 months'
        GROUP BY DATE_TRUNC('month', created_at)
        
        UNION ALL
        
        SELECT 
          DATE_TRUNC('month', submission_date) as month_date,
          0 as completed_tasks
        FROM demandes 
        WHERE submission_date >= CURRENT_DATE - INTERVAL '6 months'
        GROUP BY DATE_TRUNC('month', submission_date)
      ) t
      LEFT JOIN (
        SELECT 
          DATE_TRUNC('month', submission_date) as month_date,
          COUNT(CASE WHEN status = 'Terminé' THEN 1 END) as completed_demandes
        FROM demandes 
        WHERE submission_date >= CURRENT_DATE - INTERVAL '6 months'
        GROUP BY DATE_TRUNC('month', submission_date)
      ) d ON t.month_date = d.month_date
      GROUP BY DATE_TRUNC('month', t.month_date)
      ORDER BY DATE_TRUNC('month', t.month_date)
    `;
    
    // Construire la requête selon le rôle
    let finalQuery;
    let queryParams = [];
    
    if (userRole === 'superadmin') {
      finalQuery = `
        SELECT 
          TO_CHAR(month_date, 'Mon') as name,
          tasks,
          demandes
        FROM (
          SELECT 
            DATE_TRUNC('month', created_at) as month_date,
            COUNT(CASE WHEN status = 'completed' THEN 1 END) as tasks,
            0 as demandes
          FROM tasks 
          WHERE created_at >= CURRENT_DATE - INTERVAL '6 months'
          GROUP BY DATE_TRUNC('month', created_at)
          
          UNION ALL
          
          SELECT 
            DATE_TRUNC('month', submission_date) as month_date,
            0 as tasks,
            COUNT(CASE WHEN status = 'Terminé' THEN 1 END) as demandes
          FROM demandes 
          WHERE submission_date >= CURRENT_DATE - INTERVAL '6 months'
          GROUP BY DATE_TRUNC('month', submission_date)
        ) combined
        ORDER BY month_date
      `;
    } else if (userRole === 'directeur') {
      finalQuery = `
        SELECT 
          TO_CHAR(month_date, 'Mon') as name,
          tasks,
          demandes
        FROM (
          SELECT 
            DATE_TRUNC('month', t.created_at) as month_date,
            COUNT(CASE WHEN t.status = 'completed' THEN 1 END) as tasks,
            0 as demandes
          FROM tasks t
          JOIN users u ON t.user_id = u.id
          WHERE t.created_at >= CURRENT_DATE - INTERVAL '6 months'
            AND u.direction_id = (SELECT direction_id FROM users WHERE id = $1)
          GROUP BY DATE_TRUNC('month', t.created_at)
          
          UNION ALL
          
          SELECT 
            DATE_TRUNC('month', submission_date) as month_date,
            0 as tasks,
            COUNT(CASE WHEN status = 'Terminé' THEN 1 END) as demandes
          FROM demandes 
          WHERE submission_date >= CURRENT_DATE - INTERVAL '6 months'
            AND direction_id = (SELECT direction_id FROM users WHERE id = $1)
          GROUP BY DATE_TRUNC('month', submission_date)
        ) combined
        ORDER BY month_date
      `;
      queryParams = [userId];
    } else if (userRole === 'sous_directeur') {
      finalQuery = `
        SELECT 
          TO_CHAR(month_date, 'Mon') as name,
          tasks,
          demandes
        FROM (
          SELECT 
            DATE_TRUNC('month', t.created_at) as month_date,
            COUNT(CASE WHEN t.status = 'completed' THEN 1 END) as tasks,
            0 as demandes
          FROM tasks t
          JOIN users u ON t.user_id = u.id
          WHERE t.created_at >= CURRENT_DATE - INTERVAL '6 months'
            AND u.sous_direction_id = (SELECT sous_direction_id FROM users WHERE id = $1)
          GROUP BY DATE_TRUNC('month', t.created_at)
          
          UNION ALL
          
          SELECT 
            DATE_TRUNC('month', submission_date) as month_date,
            0 as tasks,
            COUNT(CASE WHEN status = 'Terminé' THEN 1 END) as demandes
          FROM demandes 
          WHERE submission_date >= CURRENT_DATE - INTERVAL '6 months'
            AND sous_direction_id = (SELECT sous_direction_id FROM users WHERE id = $1)
          GROUP BY DATE_TRUNC('month', submission_date)
        ) combined
        ORDER BY month_date
      `;
      queryParams = [userId];
    } else if (userRole === 'chef_service') {
      finalQuery = `
        SELECT 
          TO_CHAR(month_date, 'Mon') as name,
          tasks,
          demandes
        FROM (
          SELECT 
            DATE_TRUNC('month', t.created_at) as month_date,
            COUNT(CASE WHEN t.status = 'completed' THEN 1 END) as tasks,
            0 as demandes
          FROM tasks t
          JOIN users u ON t.user_id = u.id
          WHERE t.created_at >= CURRENT_DATE - INTERVAL '6 months'
            AND u.service_id = (SELECT service_id FROM users WHERE id = $1)
          GROUP BY DATE_TRUNC('month', t.created_at)
          
          UNION ALL
          
          SELECT 
            DATE_TRUNC('month', submission_date) as month_date,
            0 as tasks,
            COUNT(CASE WHEN status = 'Terminé' THEN 1 END) as demandes
          FROM demandes 
          WHERE submission_date >= CURRENT_DATE - INTERVAL '6 months'
            AND service_id = (SELECT service_id FROM users WHERE id = $1)
          GROUP BY DATE_TRUNC('month', submission_date)
        ) combined
        ORDER BY month_date
      `;
      queryParams = [userId];
    }
    
    const result = await pool.query(finalQuery, queryParams);
    
    // Grouper les résultats par mois
    const monthlyData = {};
    result.rows.forEach(row => {
      if (!monthlyData[row.name]) {
        monthlyData[row.name] = { name: row.name, tasks: 0, demandes: 0 };
      }
      monthlyData[row.name].tasks += parseInt(row.tasks) || 0;
      monthlyData[row.name].demandes += parseInt(row.demandes) || 0;
    });
    
    const performanceData = Object.values(monthlyData);
    
    res.json(performanceData);
  } catch (error) {
    console.error('Erreur lors de la récupération des données de performance:', error);
    res.status(500).json({ error: error.message });
  }
};