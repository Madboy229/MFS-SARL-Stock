# Options de déploiement pour MFS SARL

## 🚀 Déploiement avec base de données permanente

### Option 1: Railway (Recommandé - Gratuit)
- **Backend + BDD PostgreSQL** : Railway.app
- **Frontend** : Netlify/Vercel (gratuit)
- **Avantages** : Simple, PostgreSQL intégré, 500h/mois gratuit

### Option 2: Render
- **Backend + BDD PostgreSQL** : Render.com
- **Frontend** : Render Static Site
- **Avantages** : PostgreSQL gratuit 90 jours

### Option 3: Supabase + Netlify
- **BDD** : Supabase (PostgreSQL managed)
- **Backend** : Netlify Functions
- **Frontend** : Netlify
- **Avantages** : 2 projets gratuits, excellent pour MVP

### Option 4: PlanetScale + Vercel
- **BDD** : PlanetScale (MySQL)
- **Backend + Frontend** : Vercel
- **Avantages** : Scaling automatique

## 📝 Configuration nécessaire

### Variables d'environnement à créer:
```
DATABASE_URL=postgresql://user:pass@host:port/dbname
JWT_SECRET=your-secret-key
NODE_ENV=production
```

### Modifications du code:
1. Remplacer SQLite par PostgreSQL dans `server-sql.js`
2. Ajouter gestion des variables d'environnement
3. Scripts de migration/seed pour production

## 🎯 Recommandation
**Railway + Netlify** pour simplicité maximale et gratuité.
