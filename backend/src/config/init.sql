-- Création de la table directions
CREATE TABLE IF NOT EXISTS directions (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Création de la table sous_directions
CREATE TABLE IF NOT EXISTS sous_directions (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  direction_id INTEGER REFERENCES directions(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Création de la table services
CREATE TABLE IF NOT EXISTS services (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  sous_direction_id INTEGER REFERENCES sous_directions(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Création de la table users
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'cadre', -- 'superadmin', 'directeur', 'sous_directeur', 'chef_service', 'cadre'
  direction_id INTEGER REFERENCES directions(id),
  sous_direction_id INTEGER REFERENCES sous_directions(id),
  service_id INTEGER REFERENCES services(id),
  managed_by INTEGER REFERENCES users(id), -- Référence vers le supérieur hiérarchique
  avatar VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Création de la table tasks
CREATE TABLE IF NOT EXISTS tasks (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  status VARCHAR(50) DEFAULT 'notStarted',
  priority VARCHAR(50) DEFAULT 'medium',
  progress INTEGER DEFAULT 0,
  deadline TIMESTAMP,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  created_by INTEGER REFERENCES users(id) ON DELETE CASCADE,
  department VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Création de la table pour les pièces jointes des tâches
CREATE TABLE IF NOT EXISTS task_attachments (
  id SERIAL PRIMARY KEY,
  task_id INTEGER REFERENCES tasks(id) ON DELETE CASCADE,
  file_name VARCHAR(255) NOT NULL,
  file_path TEXT NOT NULL,
  file_type VARCHAR(100),
  file_size INTEGER,
  uploaded_by INTEGER REFERENCES users(id),
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Création de la table demandes (requests)
CREATE TABLE IF NOT EXISTS demandes (
  id SERIAL PRIMARY KEY,
  subject VARCHAR(255) NOT NULL,
  description TEXT,
  status VARCHAR(50) DEFAULT 'pending',
  priority VARCHAR(50) DEFAULT 'medium',
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  direction_id INTEGER REFERENCES directions(id),
  sous_direction_id INTEGER REFERENCES sous_directions(id),
  service_id INTEGER REFERENCES services(id),
  assigned_to INTEGER REFERENCES users(id),
  related_task_id INTEGER REFERENCES tasks(id),
  submission_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_update TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Création de la table pour les pièces jointes des demandes
CREATE TABLE IF NOT EXISTS demande_attachments (
  id SERIAL PRIMARY KEY,
  demande_id INTEGER REFERENCES demandes(id) ON DELETE CASCADE,
  file_name VARCHAR(255) NOT NULL,
  file_path TEXT NOT NULL,
  file_type VARCHAR(100),
  file_size INTEGER,
  uploaded_by INTEGER REFERENCES users(id),
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Création de la table pour les commentaires des demandes
CREATE TABLE IF NOT EXISTS demande_comments (
  id SERIAL PRIMARY KEY,
  demande_id INTEGER REFERENCES demandes(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  comment TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Création de la table notifications
CREATE TABLE IF NOT EXISTS notifications (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(50) NOT NULL,
  status VARCHAR(50) DEFAULT 'unread',
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  related_id INTEGER,
  related_type VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Création de la table collaborations
CREATE TABLE IF NOT EXISTS collaborations (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  task_id INTEGER REFERENCES tasks(id) ON DELETE CASCADE,
  type VARCHAR(50) DEFAULT 'group',
  visibility VARCHAR(50) DEFAULT 'public',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Ajouter les colonnes type et visibility si elles n'existent pas déjà
ALTER TABLE collaborations 
ADD COLUMN IF NOT EXISTS type VARCHAR(50) DEFAULT 'group',
ADD COLUMN IF NOT EXISTS visibility VARCHAR(50) DEFAULT 'public';

-- Création de la table collaboration_members
CREATE TABLE IF NOT EXISTS collaboration_members (
  id SERIAL PRIMARY KEY,
  collaboration_id INTEGER REFERENCES collaborations(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  role VARCHAR(50) DEFAULT 'member',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(collaboration_id, user_id)
);

-- Création de la table collaboration_messages
CREATE TABLE IF NOT EXISTS collaboration_messages (
  id SERIAL PRIMARY KEY,
  collaboration_id INTEGER REFERENCES collaborations(id) ON DELETE CASCADE,
  sender_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  content TEXT,
  message_type VARCHAR(50) DEFAULT 'text',
  file_url TEXT,
  file_name VARCHAR(255),
  is_edited BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Création de la table pour le statut de lecture des messages
CREATE TABLE IF NOT EXISTS message_read_status (
  id SERIAL PRIMARY KEY,
  message_id INTEGER REFERENCES collaboration_messages(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  read_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(message_id, user_id)
);

-- Création de la table shared_files
CREATE TABLE IF NOT EXISTS shared_files (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  file_path VARCHAR(255) NOT NULL,
  file_type VARCHAR(50) NOT NULL,
  file_size VARCHAR(50),
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  task_id INTEGER REFERENCES tasks(id),
  collaboration_id INTEGER REFERENCES collaborations(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Création d'un trigger pour mettre à jour le timestamp updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Application du trigger sur la table users
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Application du trigger sur la table tasks
CREATE TRIGGER update_tasks_updated_at
    BEFORE UPDATE ON tasks
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();A

-- Application du trigger sur la table demandes
CREATE TRIGGER update_demandes_updated_at
    BEFORE UPDATE ON demandes
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Application du trigger sur la table collaborations
CREATE TRIGGER update_collaborations_updated_at
    BEFORE UPDATE ON collaborations
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
    
-- Application du trigger sur la table directions
CREATE TRIGGER update_directions_updated_at
    BEFORE UPDATE ON directions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Application du trigger sur la table sous_directions
CREATE TRIGGER update_sous_directions_updated_at
    BEFORE UPDATE ON sous_directions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Application du trigger sur la table services
CREATE TRIGGER update_services_updated_at
    BEFORE UPDATE ON services
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

