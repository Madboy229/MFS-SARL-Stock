# MFS SARL - Système de Gestion de Stock

## Comptes de connexion disponibles

**ACCÈS RAPIDE - Utilisez ces identifiants pour vous connecter :**

### Administrateur
- **Email :** admin@mfs-sarl.com
- **Mot de passe :** admin123
- **Rôle :** Administrateur principal

### Chef de magasin 1
- **Email :** chef1@mfs-sarl.com
- **Mot de passe :** chef123
- **Rôle :** Chef de magasin

### Chef de magasin 2
- **Email :** chef2@mfs-sarl.com
- **Mot de passe :** chef123
- **Rôle :** Chef de magasin

### Chef de magasin 3
- **Email :** chef3@mfs-sarl.com
- **Mot de passe :** chef123
- **Rôle :** Chef de magasin

**URL de connexion :** http://localhost:3001 (cliquez sur "Se connecter")

---

## Description

MFS SARL est une application web de gestion de stock comprenant :
- Interface d'authentification (connexion/inscription)
- Dashboard avec statistiques en temps réel
- Gestion des produits (ajout, modification, suppression)
- Suivi de l'historique des mouvements de stock
- Profil utilisateur

## Prérequis

Avant de commencer, vous devez installer les éléments suivants sur votre ordinateur :

### 1. Node.js
- Allez sur https://nodejs.org
- Téléchargez la version LTS (Long Term Support)
- Lancez l'installateur et suivez les instructions
- Pour vérifier l'installation, ouvrez un terminal et tapez : `node --version`

### 2. Git (optionnel, pour cloner le projet)
- Allez sur https://git-scm.com
- Téléchargez et installez Git
- Pour vérifier : `git --version`

## Installation du projet

### Étape 1 : Télécharger le projet
Si vous avez Git :
```
git clone [URL_DU_REPO]
cd mfs-sarl-v3
```

Si vous n'avez pas Git :
- Téléchargez le fichier ZIP du projet
- Décompressez-le dans un dossier
- Ouvrez un terminal dans ce dossier

### Étape 2 : Installer les dépendances
Dans le terminal, tapez :
```
npm install
```

Cette commande va télécharger et installer tous les packages nécessaires (Express, Sequelize, JWT, etc.).

### Étape 3 : Configuration de la base de données
```
cd backend
node database/seed.js
```

Cette commande va :
- Créer la base de données SQLite
- Créer les tables nécessaires
- Ajouter des données de test

## Démarrage du serveur

### Étape 1 : Lancer le serveur
Dans le terminal, depuis la racine du projet :
```
cd backend
node server-sql.js
```

Vous devriez voir :
```
Base de données connectée avec succès !
Serveur démarré sur le port 3001
```

### Étape 2 : Accéder à l'application
Ouvrez votre navigateur web et allez à :
```
http://localhost:3001
```

## Test de l'application

### Connexion avec un compte de test
Utilisez ces identifiants pour vous connecter :
- **Email :** admin@mfs-sarl.com
- **Mot de passe :** admin123

*Voir la liste complète des comptes au début de ce document.*

### Fonctionnalités à tester
1. **Page d'accueil** : Présentation commerciale de l'entreprise
2. **Connexion** : Authentification utilisateur
3. **Dashboard** : Statistiques et aperçu du stock
4. **Produits** : Liste des produits avec gestion complète
5. **Historique** : Suivi des mouvements de stock
6. **Profil** : Informations utilisateur

## Structure du projet

```
mfs-sarl-v3/
├── backend/
│   ├── server-sql.js          # Serveur principal
│   └── database/
│       ├── models.js          # Modèles de données
│       ├── seed.js            # Données de test
│       └── mfs_sarl.sqlite    # Base de données
├── frontend/
│   ├── index.html             # Page d'accueil
│   ├── login.html             # Page de connexion
│   ├── dashboard.html         # Tableau de bord
│   ├── products.html          # Gestion produits
│   ├── history.html           # Historique
│   ├── css/                   # Feuilles de style
│   └── js/                    # Scripts JavaScript
└── package.json               # Configuration Node.js
```

## Arrêt du serveur

Pour arrêter le serveur :
- Dans le terminal, appuyez sur `Ctrl + C`
- Le serveur va s'arrêter proprement

## Dépannage

### Problème : "npm n'est pas reconnu"
- Node.js n'est pas installé correctement
- Redémarrez votre terminal après installation
- Vérifiez avec `node --version`

### Problème : "Port 3001 déjà utilisé"
- Un autre processus utilise le port
- Changez le port dans server-sql.js (ligne PORT = 3001)
- Ou arrêtez le processus existant

### Problème : "Erreur de base de données"
- Supprimez le fichier mfs_sarl.sqlite
- Relancez `node database/seed.js`

### Problème : "Page ne se charge pas"
- Vérifiez que le serveur est démarré
- Vérifiez l'URL : http://localhost:3001
- Consultez les messages d'erreur dans le terminal

## Base de données

Le projet utilise SQLite avec les tables suivantes :
- **users** : Comptes utilisateurs
- **products** : Catalogue produits
- **current_stock** : Stock actuel
- **stock_movements** : Historique des mouvements

Les données sont sauvegardées automatiquement dans le fichier `mfs_sarl.sqlite` et persistent entre les redémarrages.

## Comptes de test disponibles

**Note :** Les identifiants complets sont listés au début de ce document.

1. **Administrateur principal**
   - Email : admin@mfs-sarl.com
   - Mot de passe : admin123

2. **Chef de magasin 1**
   - Email : chef1@mfs-sarl.com
   - Mot de passe : chef123

3. **Chef de magasin 2**
   - Email : chef2@mfs-sarl.com
   - Mot de passe : chef123

4. **Chef de magasin 3**
   - Email : chef3@mfs-sarl.com
   - Mot de passe : chef123

## Support

En cas de problème :
1. Vérifiez que Node.js est installé (`node --version`)
2. Vérifiez que les dépendances sont installées (`npm list`)
3. Consultez les messages d'erreur dans le terminal
4. Redémarrez le serveur si nécessaire
