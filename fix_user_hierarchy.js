import pkg from 'pg';
const { Pool } = pkg;

// Configuration de la base de données (ajustez selon votre configuration)
const pool = new Pool({
  host: 'localhost',
  port: 5432,
  database: 'ciy_taskmaster',
  user: 'postgres',
  password: 'password',
});

async function fixUserHierarchy() {
  try {
    console.log('🔧 Début de la correction de la hiérarchie des utilisateurs...');
    
    // 1. Corriger les sous-directeurs qui n'ont pas de direction_id
    console.log('\n📋 Correction des sous-directeurs sans direction_id...');
    const fixSousDirecteursQuery = `
      UPDATE users 
      SET direction_id = (
        SELECT sd.direction_id 
        FROM sous_directions sd 
        WHERE sd.id = users.sous_direction_id
      )
      WHERE role = 'sous_directeur' 
        AND direction_id IS NULL 
        AND sous_direction_id IS NOT NULL
    `;
    const sousDirecteursResult = await pool.query(fixSousDirecteursQuery);
    console.log(`✅ ${sousDirecteursResult.rowCount} sous-directeurs corrigés`);
    
    // 2. Corriger les chefs de service qui n'ont pas de direction_id ou sous_direction_id
    console.log('\n📋 Correction des chefs de service sans direction_id/sous_direction_id...');
    const fixChefsServiceQuery = `
      UPDATE users 
      SET 
        direction_id = (
          SELECT sd.direction_id 
          FROM services s
          JOIN sous_directions sd ON s.sous_direction_id = sd.id
          WHERE s.id = users.service_id
        ),
        sous_direction_id = (
          SELECT s.sous_direction_id 
          FROM services s
          WHERE s.id = users.service_id
        )
      WHERE role = 'chef_service' 
        AND service_id IS NOT NULL
        AND (direction_id IS NULL OR sous_direction_id IS NULL)
    `;
    const chefsServiceResult = await pool.query(fixChefsServiceQuery);
    console.log(`✅ ${chefsServiceResult.rowCount} chefs de service corrigés`);
    
    // 3. Corriger les cadres et employés qui n'ont pas de direction_id ou sous_direction_id
    console.log('\n📋 Correction des cadres/employés sans direction_id/sous_direction_id...');
    const fixCadresQuery = `
      UPDATE users 
      SET 
        direction_id = (
          SELECT sd.direction_id 
          FROM services s
          JOIN sous_directions sd ON s.sous_direction_id = sd.id
          WHERE s.id = users.service_id
        ),
        sous_direction_id = (
          SELECT s.sous_direction_id 
          FROM services s
          WHERE s.id = users.service_id
        )
      WHERE role IN ('cadre', 'employe') 
        AND service_id IS NOT NULL
        AND (direction_id IS NULL OR sous_direction_id IS NULL)
    `;
    const cadresResult = await pool.query(fixCadresQuery);
    console.log(`✅ ${cadresResult.rowCount} cadres/employés corrigés`);
    
    // 4. Corriger les utilisateurs qui ont un managed_by mais pas les bonnes attributions
    console.log('\n📋 Correction basée sur la hiérarchie managed_by...');
    const fixManagedByQuery = `
      UPDATE users u1
      SET 
        direction_id = COALESCE(u1.direction_id, u2.direction_id),
        sous_direction_id = COALESCE(u1.sous_direction_id, u2.sous_direction_id),
        service_id = CASE 
          WHEN u1.role IN ('cadre', 'employe') AND u2.role = 'chef_service' 
          THEN COALESCE(u1.service_id, u2.service_id)
          ELSE u1.service_id
        END
      FROM users u2
      WHERE u1.managed_by = u2.id
        AND (u1.direction_id IS NULL OR u1.sous_direction_id IS NULL 
             OR (u1.role IN ('cadre', 'employe') AND u1.service_id IS NULL))
    `;
    const managedByResult = await pool.query(fixManagedByQuery);
    console.log(`✅ ${managedByResult.rowCount} utilisateurs corrigés via managed_by`);
    
    // 5. Afficher un résumé des utilisateurs après correction
    console.log('\n📊 Résumé après correction:');
    const summaryQuery = `
      SELECT 
        u.id,
        u.name,
        u.role,
        u.direction_id,
        d.name as direction_name,
        u.sous_direction_id,
        sd.name as sous_direction_name,
        u.service_id,
        s.name as service_name,
        u.managed_by,
        m.name as manager_name
      FROM users u
      LEFT JOIN directions d ON u.direction_id = d.id
      LEFT JOIN sous_directions sd ON u.sous_direction_id = sd.id
      LEFT JOIN services s ON u.service_id = s.id
      LEFT JOIN users m ON u.managed_by = m.id
      WHERE u.role != 'superadmin'
      ORDER BY u.role, u.name
    `;
    const summaryResult = await pool.query(summaryQuery);
    
    console.log('\n👥 Utilisateurs après correction:');
    summaryResult.rows.forEach(user => {
      console.log(`${user.name} (${user.role})`);
      console.log(`  Direction: ${user.direction_name || 'NON DÉFINIE'}`);
      console.log(`  Sous-direction: ${user.sous_direction_name || 'NON DÉFINIE'}`);
      console.log(`  Service: ${user.service_name || 'NON DÉFINI'}`);
      console.log(`  Manager: ${user.manager_name || 'AUCUN'}`);
      console.log('---');
    });
    
    // 6. Vérifier s'il reste des problèmes
    console.log('\n🔍 Vérification des problèmes restants...');
    const problemsQuery = `
      SELECT 
        COUNT(*) as count,
        'Directeurs sans direction' as problem
      FROM users 
      WHERE role = 'directeur' AND direction_id IS NULL
      
      UNION ALL
      
      SELECT 
        COUNT(*) as count,
        'Sous-directeurs sans direction ou sous-direction' as problem
      FROM users 
      WHERE role = 'sous_directeur' AND (direction_id IS NULL OR sous_direction_id IS NULL)
      
      UNION ALL
      
      SELECT 
        COUNT(*) as count,
        'Chefs de service sans direction, sous-direction ou service' as problem
      FROM users 
      WHERE role = 'chef_service' AND (direction_id IS NULL OR sous_direction_id IS NULL OR service_id IS NULL)
      
      UNION ALL
      
      SELECT 
        COUNT(*) as count,
        'Cadres/employés sans direction, sous-direction ou service' as problem
      FROM users 
      WHERE role IN ('cadre', 'employe') AND (direction_id IS NULL OR sous_direction_id IS NULL OR service_id IS NULL)
    `;
    
    const problemsResult = await pool.query(problemsQuery);
    problemsResult.rows.forEach(problem => {
      if (problem.count > 0) {
        console.log(`⚠️  ${problem.problem}: ${problem.count}`);
      } else {
        console.log(`✅ ${problem.problem}: 0`);
      }
    });
    
    console.log('\n🎉 Correction de la hiérarchie terminée!');
    
  } catch (error) {
    console.error('❌ Erreur lors de la correction:', error);
  } finally {
    await pool.end();
  }
}

// Exécuter le script
fixUserHierarchy();