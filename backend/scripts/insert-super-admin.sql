-- Script de création du Super Administrateur
-- Généré automatiquement le 2025-09-14T12:43:08.016Z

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
    'Super Admin',
    'superadmin@cuy.com',
    '$2a$10$qF1vBe/u65uHzdglpXPWa.ZSRdaCTh9PTPRpQ6xqC3Ffhz6BofjhS',
    'superadmin',
    NULL, -- Pas de direction spécifique
    NULL, -- Pas de sous-direction spécifique
    NULL, -- Pas de service spécifique
    NULL, -- Pas de supérieur hiérarchique
    NULL, -- Pas d'avatar par défaut
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
WHERE NOT EXISTS (
    SELECT 1 FROM users WHERE email = 'superadmin@cuy.com'
);

-- Vérification de la création
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM users WHERE email = 'superadmin@cuy.com') THEN
        RAISE NOTICE '✅ Super administrateur créé avec succès!';
        RAISE NOTICE 'Email: superadmin@cuy.com';
        RAISE NOTICE 'Mot de passe: SuperAdmin123!';
        RAISE NOTICE '⚠️  Changez le mot de passe après la première connexion!';
    ELSE
        RAISE NOTICE '❌ Erreur lors de la création du super administrateur.';
    END IF;
END $$;
