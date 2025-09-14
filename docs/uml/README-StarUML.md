# Diagrammes UML CIY Taskmaster - Format StarUML

## Vue d'ensemble

Ce dossier contient les diagrammes UML de l'application CIY Taskmaster au format StarUML (.mdj) ainsi qu'en format Markdown avec syntaxe Mermaid pour la visualisation.

## Fichiers disponibles

### Format StarUML
- **CIY-Taskmaster.mdj** : Projet StarUML complet avec tous les diagrammes

### Format Markdown/Mermaid
- **use-case-diagram.md** : Diagramme de cas d'usage
- **sequence-diagram.md** : Diagrammes de séquence
- **class-diagram.md** : Diagramme de classes
- **activity-diagram.md** : Diagrammes d'activité

## Utilisation avec StarUML

### Installation de StarUML

1. Téléchargez StarUML depuis [http://staruml.io/](http://staruml.io/)
2. Installez l'application sur votre système
3. Lancez StarUML

### Ouverture du projet

1. Dans StarUML, allez dans **File > Open**
2. Sélectionnez le fichier `CIY-Taskmaster.mdj`
3. Le projet s'ouvrira avec tous les diagrammes organisés en packages

### Structure du projet StarUML

Le projet est organisé en packages suivants :

```
CIY Taskmaster
├── Use Case Model
│   ├── Use Case Diagram
│   ├── Acteurs (Utilisateur, Chef de Service, Directeur, etc.)
│   └── Cas d'usage (Créer demande, Approuver, Gérer utilisateurs, etc.)
├── Class Model
│   ├── Class Diagram
│   └── Classes métier (User, Demande, Task, Service, Collaboration, etc.)
├── Sequence Model
│   ├── Création Demande
│   ├── Authentification
│   └── Collaboration
└── Activity Model
    ├── Processus Demande
    ├── Gestion Tâches
    └── Administration
```

### Navigation dans StarUML

1. **Model Explorer** : Utilisez le panneau de gauche pour naviguer entre les packages et diagrammes
2. **Diagrammes** : Double-cliquez sur un diagramme pour l'ouvrir
3. **Propriétés** : Le panneau de droite affiche les propriétés des éléments sélectionnés
4. **Toolbox** : Utilisez la boîte à outils pour ajouter de nouveaux éléments

### Modification des diagrammes

#### Diagramme de cas d'usage
- Ajoutez de nouveaux acteurs depuis la toolbox
- Créez des cas d'usage et reliez-les aux acteurs
- Utilisez les relations d'inclusion et d'extension

#### Diagramme de classes
- Ajoutez des classes avec leurs attributs et méthodes
- Créez des associations, héritages et compositions
- Définissez les multiplicités des relations

#### Diagrammes de séquence
- Ajoutez des lifelines pour chaque objet
- Créez des messages entre les objets
- Utilisez les fragments pour les conditions et boucles

#### Diagrammes d'activité
- Utilisez les nœuds d'activité pour les actions
- Ajoutez des nœuds de décision pour les conditions
- Créez des swimlanes pour organiser par responsabilité

## Contenu des diagrammes

### Diagramme de cas d'usage

**Acteurs principaux :**
- Utilisateur (employé de base)
- Chef de Service
- Directeur
- Administrateur
- Super Administrateur

**Cas d'usage principaux :**
- Gestion des demandes (créer, consulter, modifier, approuver)
- Gestion des tâches (créer, assigner, suivre, terminer)
- Collaboration (créer espaces, inviter membres, échanger)
- Administration (gérer utilisateurs, services, permissions)
- Authentification et notifications

### w
### Diagrammes de séquence

1. **Création et approbation de demande**
2. **Authentification et autorisation**
3. **Collaboration en temps réel**
4. **Gestion des tâches**
5. **Gestion des erreurs**

### Diagrammes d'activité

1. **Processus de création et traitement d'une demande**
2. **Processus de gestion des tâches**
3. **Processus de collaboration**
4. **Processus d'administration des utilisateurs**
5. **Processus de notification**

## Export et partage

### Export d'images

1. Sélectionnez un diagramme
2. Allez dans **File > Export Diagram**
3. Choisissez le format (PNG, JPG, SVG, PDF)
4. Configurez les options d'export

### Export de documentation

1. Allez dans **Tools > Generate Documentation**
2. Sélectionnez les éléments à inclure
3. Choisissez le format de sortie (HTML, Word)
4. Générez la documentation

### Partage du projet

- Le fichier `.mdj` peut être partagé directement
- Utilisez un système de contrôle de version (Git) pour le suivi des modifications
- Exportez en XMI pour l'interopérabilité avec d'autres outils UML

## Bonnes pratiques

### Organisation
- Utilisez des packages pour organiser les diagrammes par domaine
- Nommez clairement tous les éléments
- Ajoutez des descriptions aux éléments complexes

### Modélisation
- Respectez les conventions UML
- Utilisez des stéréotypes pour clarifier les rôles
- Maintenez la cohérence entre les diagrammes

### Collaboration
- Documentez les modifications importantes
- Utilisez des branches pour les modifications majeures
- Synchronisez régulièrement avec l'équipe

## Maintenance

### Mise à jour des diagrammes

1. **Après modification du code** :
   - Mettez à jour le diagramme de classes
   - Vérifiez les diagrammes de séquence
   - Adaptez les diagrammes d'activité si nécessaire

2. **Après ajout de fonctionnalités** :
   - Ajoutez les nouveaux cas d'usage
   - Créez les nouveaux diagrammes de séquence
   - Mettez à jour les diagrammes d'activité

3. **Après modification de l'architecture** :
   - Révisez tous les diagrammes
   - Vérifiez la cohérence globale
   - Mettez à jour la documentation

### Validation

- Vérifiez que les diagrammes reflètent fidèlement le système
- Validez avec les parties prenantes
- Testez la compréhension avec de nouveaux développeurs

## Support

Pour toute question sur l'utilisation de ces diagrammes :

1. Consultez la documentation StarUML : [http://docs.staruml.io/](http://docs.staruml.io/)
2. Référez-vous aux spécifications UML 2.5
3. Contactez l'équipe de développement pour les aspects métier

## Versions

- **v1.0** : Version initiale avec tous les diagrammes de base
- Les versions futures incluront les évolutions du système

---

*Ce document fait partie de la documentation technique du projet CIY Taskmaster.*