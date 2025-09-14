# Scripts de Création du Super Administrateur

Ce dossier contient les scripts nécessaires pour créer un super administrateur dans la base de données CIY TaskMaster.

## Fichiers

- `create-super-admin.js` - Script Node.js principal qui génère le hash du mot de passe et crée le script SQL
- `create-super-admin.bat` - Script batch Windows pour exécuter facilement le script Node.js
- `insert-super-admin.sql` - Script SQL généré automatiquement (créé après exécution)
- `create-super-admin.sql` - Script SQL existant (legacy)

## Utilisation

### Méthode 1: Script automatique (Recommandé)

1. **Exécuter le script de génération:**
   ```bash
   # Depuis le dossier backend
   node scripts/create-super-admin.js
   
   # Ou double-cliquer sur create-super-admin.bat sous Windows
   ```

2. **Le script va:**
   - Générer un hash bcrypt sécurisé pour le mot de passe
   - Créer un fichier `insert-super-admin.sql` avec les bonnes données
   - Afficher les informations de connexion

3. **Exécuter le SQL dans pgAdmin:**
   - Ouvrir pgAdmin
   - Se connecter à la base de données `ciy_taskmaster`
   - Ouvrir Query Tool
   - Charger le fichier `scripts/insert-super-admin.sql`
   - Exécuter le script

### Méthode 2: Script manuel

1. Utiliser le script existant `create-super-admin.sql`
2. L'exécuter directement dans pgAdmin

## Informations par défaut

**Super Admin généré automatiquement:**
- **Email:** `superadmin@ciy.com`
- **Mot de passe:** `SuperAdmin123!`
- **Rôle:** `superadmin`

**Super Admin du script legacy:**
- **Email:** `akamadmin@cuy.com`
- **Mot de passe:** `Admin123!`
- **Rôle:** `superadmin`

## Sécurité

⚠️ **Important:** Changez le mot de passe après la première connexion!

## Structure de la table users

```sql
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'cadre',
  direction_id INTEGER REFERENCES directions(id),
  sous_direction_id INTEGER REFERENCES sous_directions(id),
  service_id INTEGER REFERENCES services(id),
  managed_by INTEGER REFERENCES users(id),
  avatar VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 2. Script de Structure Organisationnelle

### Fichiers
- `insert-organizational-structure.sql` : Script SQL pour insérer toute la structure organisationnelle
- `insert-organizational-structure.bat` : Script batch pour faciliter l'exécution

### Structure incluse
- **8 Directions** principales de la CIY
- **22 Sous-directions/Cellules**
- **45+ Services** spécialisés

### Utilisation

#### Méthode automatique (Windows)
```bash
cd backend/scripts
.\insert-organizational-structure.bat
```

#### Méthode manuelle (pgAdmin)
1. Ouvrez pgAdmin et connectez-vous à votre base de données
2. Clic droit sur votre base de données > Query Tool
3. Ouvrez le fichier `insert-organizational-structure.sql`
4. Exécutez le script (F5 ou bouton Execute)

### Sécurité
- Le script utilise `ON CONFLICT DO NOTHING` pour éviter les doublons
- Peut être exécuté plusieurs fois sans problème
- Respecte l'intégrité référentielle de la base de données

## Troubleshooting

- **Erreur de connexion à la base de données** : Vérifiez que PostgreSQL est en cours d'exécution et que les paramètres de connexion dans `.env` sont corrects
- **Erreur "user already exists"** : L'utilisateur existe déjà, vous pouvez l'ignorer ou modifier l'email dans le script
- **Erreur "relation already exists"** : Les données existent déjà, le script les ignore automatiquement
- **Erreur de permissions** : Assurez-vous que l'utilisateur PostgreSQL a les droits de création sur la base de données

## Dépannage

### Erreur "psql command not found"
Le script Node.js ne nécessite pas psql, il génère juste le fichier SQL à exécuter manuellement dans pgAdmin.

### Erreur "Super admin already exists"
Un super administrateur existe déjà. Vérifiez avec:
```sql
SELECT id, name, email, role FROM users WHERE role = 'superadmin';
```

### Problème de hash de mot de passe
Le script utilise bcryptjs avec un salt rounds de 10, compatible avec le système d'authentification de l'application.