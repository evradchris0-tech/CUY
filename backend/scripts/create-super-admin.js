import { hashPassword } from '../src/utils/hash.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration du super admin
const SUPER_ADMIN = {
  name: 'Super Admin',
  email: 'superadmin@cuy.com',
  password: 'SuperAdmin123!',
  role: 'superadmin'
};

async function createSuperAdminScript() {
  try {
    console.log('🔐 Génération du hash pour le mot de passe...');
    const hashedPassword = await hashPassword(SUPER_ADMIN.password);
    
    console.log('📝 Création du script SQL...');
    
    const sqlScript = `-- Script de création du Super Administrateur
-- Généré automatiquement le ${new Date().toISOString()}

-- Vérifier si un super admin existe déjà
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM users WHERE role = 'superadmin' LIMIT 1) THEN
        RAISE NOTICE '⚠️  Un super administrateur existe déjà dans la base de données.';
        RAISE NOTICE 'Consultez la table users pour voir les administrateurs existants :';
        RAISE NOTICE 'SELECT id, name, email, role FROM users WHERE role = ''superadmin'';';
    ELSE
        RAISE NOTICE '✅ Aucun super administrateur trouvé. Procédure de création...';
    END IF;
END $$;

-- Insérer le super administrateur
INSERT INTO users (
    name, 
    email, 
    password, 
    role, 
    direction_id, 
    sous_direction_id, 
    service_id, 
    managed_by, 
    avatar, 
    created_at, 
    updated_at
) 
SELECT 
    '${SUPER_ADMIN.name}',
    '${SUPER_ADMIN.email}',
    '${hashedPassword}',
    '${SUPER_ADMIN.role}',
    NULL, -- Pas de direction spécifique
    NULL, -- Pas de sous-direction spécifique
    NULL, -- Pas de service spécifique
    NULL, -- Pas de supérieur hiérarchique
    NULL, -- Pas d'avatar par défaut
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
WHERE NOT EXISTS (
    SELECT 1 FROM users WHERE email = '${SUPER_ADMIN.email}'
);

-- Vérification de la création
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM users WHERE email = '${SUPER_ADMIN.email}') THEN
        RAISE NOTICE '✅ Super administrateur créé avec succès!';
        RAISE NOTICE 'Email: ${SUPER_ADMIN.email}';
        RAISE NOTICE 'Mot de passe: ${SUPER_ADMIN.password}';
        RAISE NOTICE '⚠️  Changez le mot de passe après la première connexion!';
    ELSE
        RAISE NOTICE '❌ Erreur lors de la création du super administrateur.';
    END IF;
END $$;
`;

    // Écrire le script SQL dans un fichier
    const sqlFilePath = path.join(__dirname, 'insert-super-admin.sql');
    fs.writeFileSync(sqlFilePath, sqlScript);
    
    console.log('✅ Script SQL créé avec succès!');
    console.log(`📁 Fichier: ${sqlFilePath}`);
    console.log('');
    console.log('🔑 Informations du Super Admin:');
    console.log(`   Email: ${SUPER_ADMIN.email}`);
    console.log(`   Mot de passe: ${SUPER_ADMIN.password}`);
    console.log('');
    console.log('📋 Pour exécuter le script dans pgAdmin:');
    console.log('   1. Ouvrez pgAdmin');
    console.log('   2. Connectez-vous à votre base de données');
    console.log('   3. Ouvrez l\'outil Query Tool');
    console.log(`   4. Chargez le fichier: ${sqlFilePath}`);
    console.log('   5. Exécutez le script');
    console.log('');
    console.log('⚠️  N\'oubliez pas de changer le mot de passe après la première connexion!');
    
} catch (error) {
    console.error('❌ Erreur lors de la création du script:', error);
    process.exit(1);
}
}

// Exécuter le script
createSuperAdminScript();