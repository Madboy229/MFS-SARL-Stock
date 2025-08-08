# Guide de Démarrage - MFS SARL

## Instructions pour démarrer le serveur

### Prérequis vérifiés
Avant de commencer, assurez-vous que Node.js est installé :
```
node --version
```
Cette commande doit afficher une version (ex: v18.17.0 ou plus récent).

### Étape 1 : Naviguer vers le projet
Ouvrez un terminal (invite de commandes) et allez dans le dossier du projet :
```
cd "chemin/vers/votre/dossier/mfs-sarl-v3"
```

**Exemple concret :**
```
cd "C:\Users\VotreNom\Documents\mfs-sarl-v3"
```

### Étape 2 : Installer les dépendances
Cette commande télécharge tous les packages nécessaires au fonctionnement :
```
npm install
```

**Pourquoi cette commande ?**
- Installe Express (serveur web)
- Installe Sequelize (base de données)
- Installe JWT (sécurité)
- Installe tous les autres packages requis

**Résultat attendu :** Un dossier `node_modules` est créé avec tous les packages.

### Étape 3 : Initialiser la base de données
```
cd backend
node database/migrate.js
```

**Pourquoi ces commandes ?**
- `cd backend` : Se déplace dans le dossier serveur
- `node database/migrate.js` : Crée la base SQLite et ajoute des données de test

**Résultat attendu :** 
```
✅ Base de données créée avec succès !
✅ Tables créées
✅ Utilisateurs créés
✅ Produits créés
✅ Stocks initiaux créés
```

### Étape 4 : Démarrer le serveur
Toujours depuis le dossier backend :
```
node server-sql.js
```

**Pourquoi cette commande ?**
- Lance le serveur Express sur le port 3001
- Connecte la base de données SQLite
- Active toutes les API REST
- Sert les fichiers frontend

**Résultat attendu :**
```
Base de données connectée avec succès !
Serveur démarré sur le port 3001
```

### Étape 5 : Accéder au site
Ouvrez votre navigateur et allez à :
```
http://localhost:3001
```

**Test de connexion :**
- Cliquez sur "Se connecter" en haut à droite
- Email : admin@mfs.com
- Mot de passe : admin123

## Commandes résumées dans l'ordre

```bash
# 1. Aller dans le projet
cd "chemin/vers/mfs-sarl-v3"

# 2. Installer les dépendances
npm install

# 3. Aller dans backend
cd backend

# 4. Créer la base de données
node database/migrate.js

# 5. Démarrer le serveur
node server-sql.js
```

## Arrêt du serveur

Pour arrêter le serveur proprement :
- Dans le terminal, appuyez sur `Ctrl + C`
- Le serveur s'arrêtera et vous reviendrez à l'invite de commandes

## Redémarrage

Pour redémarrer le serveur plus tard :
```bash
# Aller dans le dossier backend du projet
cd "chemin/vers/mfs-sarl-v3/backend"

# Relancer le serveur
node server-sql.js
```

## Problèmes courants

### "npm n'est pas reconnu"
**Cause :** Node.js n'est pas installé ou mal configuré
**Solution :** Téléchargez et installez Node.js depuis https://nodejs.org

### "Port 3001 already in use"
**Cause :** Le port 3001 est déjà utilisé
**Solution :** Arrêtez l'ancien processus avec `Ctrl + C` ou changez le port dans server-sql.js

### "Cannot find module"
**Cause :** Les dépendances ne sont pas installées
**Solution :** Exécutez `npm install` depuis la racine du projet

### "Database connection failed"
**Cause :** La base de données n'est pas initialisée
**Solution :** Exécutez `node database/migrate.js` depuis le dossier backend

## Notes importantes

- **Toujours démarrer depuis le dossier backend** : `cd backend` puis `node server-sql.js`
- **Ne fermez pas le terminal** : Le serveur fonctionne tant que le terminal reste ouvert
- **La base de données persiste** : Vos données restent même après arrêt du serveur
- **Un seul serveur à la fois** : N'exécutez qu'une instance du serveur
