import pkg from 'pg';
const { Pool } = pkg;

const pool = new Pool({
  user: 'postgres',
  host: '192.168.1.123',
  database: 'CUY',
  password: 'Myhero1234',
  port: 5432
});

async function createTestDemande() {
  try {
    console.log('Création d\'une demande de test...');
    
    const result = await pool.query(`
      INSERT INTO demandes (subject, description, status, priority, user_id, direction_id, sous_direction_id) 
      VALUES ($1, $2, $3, $4, $5, $6, $7) 
      RETURNING *
    `, [
      'Test demande sous-directeur',
      'Demande de test pour vérifier le filtrage hiérarchique',
      'pending',
      'high',
      2, // user_id du sous_directeur
      1, // direction_id
      2  // sous_direction_id
    ]);
    
    console.log('✅ Demande créée avec succès:', result.rows[0]);
    
    // Vérifier combien de demandes existent maintenant
    const countResult = await pool.query('SELECT COUNT(*) FROM demandes');
    console.log('📊 Nombre total de demandes dans la base:', countResult.rows[0].count);
    
  } catch (error) {
    console.error('❌ Erreur lors de la création de la demande:', error.message);
  } finally {
    await pool.end();
  }
}

createTestDemande();