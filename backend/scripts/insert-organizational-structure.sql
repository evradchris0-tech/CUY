-- Script d'insertion de la structure organisationnelle de la CUY
-- Généré automatiquement le 2025-06-13

-- Insertion des Directions
INSERT INTO directions (name, description) VALUES
('Direction des Ressources Humaines', 'Gestion des ressources humaines et du personnel'),
('Direction du Développement des Infrastructures et du développement', 'Développement et maintenance des infrastructures'),
('Direction de l''Urbanisme, de l''Architecture et du Centre-Ville', 'Planification urbaine et développement architectural'),
('Direction de l''Environnement et du Développement Durable', 'Protection environnementale et développement durable'),
('Direction du Bon Ordre Urbain', 'Maintien de l''ordre et de la sécurité urbaine'),
('Direction des Affaires Économiques, Financières et du Budget', 'Gestion financière et économique'),
('Direction des Affaires Sociales, Culturelles et Sportives', 'Développement social, culturel et sportif'),
('Direction des Jardins et Espaces Verts', 'Gestion des espaces verts et jardins')
ON CONFLICT (name) DO NOTHING;

-- Insertion des Sous-Directions

-- Direction des Ressources Humaines
INSERT INTO sous_directions (name, description, direction_id) VALUES
('Sous-Direction des Ressources Humaines', 'Gestion du personnel et de la solde', (SELECT id FROM directions WHERE name = 'Direction des Ressources Humaines')),
('Sous-Direction du développement des RH', 'Développement des compétences et formation', (SELECT id FROM directions WHERE name = 'Direction des Ressources Humaines'));

-- Direction du Développement des Infrastructures
INSERT INTO sous_directions (name, description, direction_id) VALUES
('Cellule de la recherche et développement participatif', 'Recherche et développement participatif', (SELECT id FROM directions WHERE name = 'Direction du Développement des Infrastructures et du développement')),
('Sous-Direction construction et entretien', 'Construction et entretien des infrastructures', (SELECT id FROM directions WHERE name = 'Direction du Développement des Infrastructures et du développement')),
('Sous-Direction des équipements', 'Gestion des équipements municipaux', (SELECT id FROM directions WHERE name = 'Direction du Développement des Infrastructures et du développement'));

-- Direction de l'Urbanisme
INSERT INTO sous_directions (name, description, direction_id) VALUES
('Cellule des Études, planification et prospective', 'Études et planification urbaine', (SELECT id FROM directions WHERE name = 'Direction de l''Urbanisme, de l''Architecture et du Centre-Ville')),
('Sous-Direction Urbanisme et Architecture', 'Urbanisme et architecture', (SELECT id FROM directions WHERE name = 'Direction de l''Urbanisme, de l''Architecture et du Centre-Ville')),
('Sous-Direction de l''Environnement et du Developpement Durable', 'Environnement et développement durable urbain', (SELECT id FROM directions WHERE name = 'Direction de l''Urbanisme, de l''Architecture et du Centre-Ville'));

-- Direction de l'Environnement
INSERT INTO sous_directions (name, description, direction_id) VALUES
('Sous-Direction de l''Environnement', 'Protection et promotion environnementale', (SELECT id FROM directions WHERE name = 'Direction de l''Environnement et du Développement Durable'));

-- Direction du Bon Ordre Urbain
INSERT INTO sous_directions (name, description, direction_id) VALUES
('Sous-Direction de la lutte contre le désordre', 'Lutte contre les désordres urbains', (SELECT id FROM directions WHERE name = 'Direction du Bon Ordre Urbain')),
('Sous-Direction contrôle occupation voie publique', 'Contrôle de l''occupation de la voie publique', (SELECT id FROM directions WHERE name = 'Direction du Bon Ordre Urbain')),
('Sous-Direction lutte contre l''insalubrité', 'Lutte contre l''insalubrité', (SELECT id FROM directions WHERE name = 'Direction du Bon Ordre Urbain')),
('Sous-Direction de la logistique et des Transmissions', 'Logistique et transmissions', (SELECT id FROM directions WHERE name = 'Direction du Bon Ordre Urbain'));

-- Direction des Affaires Économiques
INSERT INTO sous_directions (name, description, direction_id) VALUES
('Cellule des Affaires économiques', 'Affaires économiques', (SELECT id FROM directions WHERE name = 'Direction des Affaires Économiques, Financières et du Budget')),
('Sous-Direction recettes fiscales', 'Gestion des recettes fiscales', (SELECT id FROM directions WHERE name = 'Direction des Affaires Économiques, Financières et du Budget')),
('Sous-Direction Budget et Comptabilité', 'Budget et comptabilité', (SELECT id FROM directions WHERE name = 'Direction des Affaires Économiques, Financières et du Budget')),
('Sous-Direction Moyens Généraux', 'Moyens généraux et approvisionnements', (SELECT id FROM directions WHERE name = 'Direction des Affaires Économiques, Financières et du Budget')),
('Sous-Direction Marchés Publics', 'Gestion des marchés publics', (SELECT id FROM directions WHERE name = 'Direction des Affaires Économiques, Financières et du Budget'));

-- Direction des Affaires Sociales
INSERT INTO sous_directions (name, description, direction_id) VALUES
('Sous-Direction affaires sociales', 'Affaires sociales et santé', (SELECT id FROM directions WHERE name = 'Direction des Affaires Sociales, Culturelles et Sportives')),
('Sous-Direction affaires culturelles', 'Affaires culturelles et tourisme', (SELECT id FROM directions WHERE name = 'Direction des Affaires Sociales, Culturelles et Sportives')),
('Sous-Direction jeunesse et sports', 'Jeunesse, éducation et sports', (SELECT id FROM directions WHERE name = 'Direction des Affaires Sociales, Culturelles et Sportives'));

-- Direction des Jardins
INSERT INTO sous_directions (name, description, direction_id) VALUES
('Sous-Direction Parcs et Jardins', 'Gestion des parcs et jardins', (SELECT id FROM directions WHERE name = 'Direction des Jardins et Espaces Verts')),
('Sous-Direction Forêts Communautaires', 'Gestion des forêts communautaires', (SELECT id FROM directions WHERE name = 'Direction des Jardins et Espaces Verts')),
('Centre des Techniques et Productions Horticoles', 'Techniques et productions horticoles', (SELECT id FROM directions WHERE name = 'Direction des Jardins et Espaces Verts'));

-- Insertion des Services

-- Services de la Direction des Ressources Humaines
INSERT INTO services (name, description, sous_direction_id) VALUES
('Service du personnel', 'Gestion du personnel', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction des Ressources Humaines')),
('Service de la Solde', 'Gestion de la solde et paie', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction des Ressources Humaines')),
('Service GPEEC', 'Gestion prévisionnelle des emplois et compétences', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction du développement des RH')),
('Service de la formation et du développement des compétences', 'Formation et développement des compétences', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction du développement des RH'));

-- Services de la Direction du Développement des Infrastructures
INSERT INTO services (name, description, sous_direction_id) VALUES
('Service de la voirie et réseaux divers', 'Voirie et réseaux divers', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction construction et entretien')),
('Service de l''éclairage public', 'Éclairage public', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction construction et entretien')),
('Service des Bâtiments', 'Gestion des bâtiments', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction construction et entretien')),
('Garage municipal', 'Garage et maintenance véhicules', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction des équipements')),
('Service du carburant et lubrifiants', 'Carburant et lubrifiants', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction des équipements')),
('Service des Ateliers municipaux', 'Ateliers municipaux', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction des équipements'));

-- Services de la Direction de l'Urbanisme
INSERT INTO services (name, description, sous_direction_id) VALUES
('Observation Urbaine', 'Observation et analyse urbaine', (SELECT id FROM sous_directions WHERE name = 'Cellule des Études, planification et prospective')),
('Service des Affaires Foncières', 'Affaires foncières', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction Urbanisme et Architecture')),
('Service de la Mobilité Urbaine', 'Mobilité urbaine', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction Urbanisme et Architecture')),
('Service Urbanisme et Habitat', 'Urbanisme et habitat', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction Urbanisme et Architecture')),
('Service de la promotion de l''Environnement et du Développement', 'Promotion environnementale et développement', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction de l''Environnement et du Developpement Durable'));

-- Services de la Direction de l'Environnement
INSERT INTO services (name, description, sous_direction_id) VALUES
('Service de la promotion de l''Environnement', 'Promotion de l''environnement', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction de l''Environnement'));

-- Services de la Direction du Bon Ordre Urbain
INSERT INTO services (name, description, sous_direction_id) VALUES
('Service des Amendes', 'Gestion des amendes', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction de la lutte contre le désordre')),
('Brigades diverses (désordre, publicité, lotissements)', 'Brigades spécialisées', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction de la lutte contre le désordre')),
('Brigade de lutte contre les désordres urbains sur le domaine public et les propriétés communale', 'Brigade anti-désordres', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction de la lutte contre le désordre')),
('Brigade de stationnement', 'Brigade de stationnement', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction contrôle occupation voie publique')),
('Service de la Police Municipale', 'Police municipale', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction contrôle occupation voie publique')),
('Service des requêtes', 'Traitement des requêtes', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction lutte contre l''insalubrité')),
('Service des recherches', 'Service des recherches', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction lutte contre l''insalubrité')),
('Service de gestion du materiel', 'Gestion du matériel', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction de la logistique et des Transmissions')),
('Service des Transmissions', 'Transmissions et communications', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction de la logistique et des Transmissions'));

-- Services de la Direction des Affaires Économiques
INSERT INTO services (name, description, sous_direction_id) VALUES
('Service mobilisation fiscale', 'Mobilisation fiscale', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction recettes fiscales')),
('Service recette non fiscale', 'Recettes non fiscales', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction recettes fiscales')),
('Service du budget et dépenses', 'Budget et dépenses', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction Budget et Comptabilité')),
('Service comptabilité analytique', 'Comptabilité analytique', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction Budget et Comptabilité')),
('Service des Affaires Generaux', 'Affaires générales', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction Moyens Généraux')),
('Service des Achats et Approvisionnements Divers', 'Achats et approvisionnements', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction Moyens Généraux')),
('Service des marchés de travaux', 'Marchés de travaux', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction Marchés Publics')),
('Service des Fournitures et Autres', 'Fournitures et autres marchés', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction Marchés Publics'));

-- Services de la Direction des Affaires Sociales
INSERT INTO services (name, description, sous_direction_id) VALUES
('Service santé', 'Services de santé', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction affaires sociales')),
('Service affaires sociales', 'Affaires sociales', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction affaires sociales')),
('Service promotion de la femme', 'Promotion de la femme', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction affaires sociales')),
('Service arts et culture', 'Arts et culture', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction affaires culturelles')),
('Service tourisme', 'Tourisme', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction affaires culturelles')),
('Service système éducatif', 'Système éducatif', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction jeunesse et sports')),
('Service insertion pro', 'Insertion professionnelle', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction jeunesse et sports')),
('Service activités sportives', 'Activités sportives', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction jeunesse et sports'));

-- Services de la Direction des Jardins
INSERT INTO services (name, description, sous_direction_id) VALUES
('Service aménagement', 'Aménagement des parcs', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction Parcs et Jardins')),
('Service entretien', 'Entretien des parcs', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction Parcs et Jardins')),
('Service aménagement', 'Aménagement forestier', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction Forêts Communautaires')),
('Service entretien', 'Entretien forestier', (SELECT id FROM sous_directions WHERE name = 'Sous-Direction Forêts Communautaires'));

-- Affichage du résumé
DO $$
BEGIN
    RAISE NOTICE '✅ Structure organisationnelle insérée avec succès!';
    RAISE NOTICE 'Directions créées: %', (SELECT COUNT(*) FROM directions);
    RAISE NOTICE 'Sous-directions créées: %', (SELECT COUNT(*) FROM sous_directions);
    RAISE NOTICE 'Services créés: %', (SELECT COUNT(*) FROM services);
    RAISE NOTICE '';
    RAISE NOTICE '📋 Pour voir la structure complète:';
    RAISE NOTICE 'SELECT d.name as direction, sd.name as sous_direction, s.name as service';
    RAISE NOTICE 'FROM directions d';
    RAISE NOTICE 'LEFT JOIN sous_directions sd ON d.id = sd.direction_id';
    RAISE NOTICE 'LEFT JOIN services s ON sd.id = s.sous_direction_id';
    RAISE NOTICE 'ORDER BY d.id, sd.id, s.id;';
END $$;