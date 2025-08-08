// backend/server.js
const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const path = require('path');
const JsonDatabase = require('./database/jsondb');

const app = express();
const PORT = 3001;
const JWT_SECRET = 'votre_secret_jwt_mfs_sarl_2025';

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// Initialisation base de données
const db = new JsonDatabase();

// Middleware d'authentification
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Token manquant' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: 'Token invalide' });
        req.user = user;
        next();
    });
};

// 🔐 ROUTES AUTHENTIFICATION
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        const users = await db.getUsers();
        const user = users.find(u => u.email === email);
        
        if (!user || !await bcrypt.compare(password, user.password)) {
            return res.status(401).json({ error: 'Identifiants invalides' });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        console.error('Erreur login:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

app.post('/api/auth/change-password', authenticateToken, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const userId = req.user.id;

        const users = await db.getUsers();
        const user = users.find(u => u.id === userId);

        if (!user || !await bcrypt.compare(currentPassword, user.password)) {
            return res.status(400).json({ error: 'Mot de passe actuel incorrect' });
        }

        const hashedNewPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedNewPassword;

        await db.updateUser(userId, user);
        res.json({ message: 'Mot de passe modifié avec succès' });
    } catch (error) {
        console.error('Erreur changement mot de passe:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// 📦 ROUTES PRODUITS
app.get('/api/products', authenticateToken, async (req, res) => {
    try {
        const products = await db.getProducts();
        res.json(products);
    } catch (error) {
        console.error('Erreur récupération produits:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

app.post('/api/products', authenticateToken, async (req, res) => {
    try {
        const { name, category, unit, minimumStock } = req.body;
        
        const newProduct = {
            id: Date.now().toString(),
            name,
            category,
            unit,
            minimumStock: parseInt(minimumStock),
            createdAt: new Date().toISOString(),
            createdBy: req.user.id
        };

        await db.addProduct(newProduct);
        
        // Initialiser le stock à 0
        await db.updateCurrentStock(newProduct.id, 0);
        
        res.status(201).json(newProduct);
    } catch (error) {
        console.error('Erreur création produit:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

app.put('/api/products/:id', authenticateToken, async (req, res) => {
    try {
        const productId = req.params.id;
        const updateData = req.body;

        await db.updateProduct(productId, updateData);
        res.json({ message: 'Produit modifié avec succès' });
    } catch (error) {
        console.error('Erreur modification produit:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

app.delete('/api/products/:id', authenticateToken, async (req, res) => {
    try {
        const productId = req.params.id;
        
        await db.deleteProduct(productId);
        res.json({ message: 'Produit supprimé avec succès' });
    } catch (error) {
        console.error('Erreur suppression produit:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// 📊 ROUTES STOCK
app.get('/api/stock/current', authenticateToken, async (req, res) => {
    try {
        const currentStock = await db.getCurrentStock();
        const products = await db.getProducts();
        
        const stockWithDetails = currentStock.map(stock => {
            const product = products.find(p => p.id === stock.productId);
            return {
                ...stock,
                productName: product?.name || 'Produit inconnu',
                productCategory: product?.category || '',
                minimumStock: product?.minimumStock || 0,
                isLowStock: stock.quantity <= (product?.minimumStock || 0)
            };
        });

        res.json(stockWithDetails);
    } catch (error) {
        console.error('Erreur récupération stock:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

app.get('/api/stock/movements', authenticateToken, async (req, res) => {
    try {
        let movements = await db.getStockMovements();
        
        // Filtrage par utilisateur si spécifié
        if (req.query.user) {
            movements = movements.filter(m => m.userId === req.query.user);
        }
        
        // Filtrage par date si spécifié
        if (req.query.startDate && req.query.endDate) {
            movements = movements.filter(m => {
                const movementDate = new Date(m.createdAt);
                return movementDate >= new Date(req.query.startDate) && 
                       movementDate <= new Date(req.query.endDate);
            });
        }
        
        // Filtrage par produit si spécifié
        if (req.query.productId) {
            movements = movements.filter(m => m.productId === req.query.productId);
        }
        
        // Tri par date décroissante
        movements.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        
        res.json(movements);
    } catch (error) {
        console.error('Erreur récupération mouvements:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

app.post('/api/stock/movements', authenticateToken, async (req, res) => {
    try {
        const { productId, type, quantity, reason } = req.body;
        
        const movement = {
            id: Date.now().toString(),
            productId,
            type, // 'entry' ou 'exit'
            quantity: parseInt(quantity),
            reason,
            userId: req.user.id,
            userName: req.user.name || req.user.email,
            createdAt: new Date().toISOString()
        };

        // Enregistrer le mouvement
        await db.addStockMovement(movement);
        
        // Mettre à jour le stock actuel
        const currentStock = await db.getCurrentStock();
        const existingStock = currentStock.find(s => s.productId === productId);
        
        let newQuantity;
        if (type === 'entry') {
            newQuantity = (existingStock?.quantity || 0) + parseInt(quantity);
        } else {
            newQuantity = Math.max(0, (existingStock?.quantity || 0) - parseInt(quantity));
        }
        
        await db.updateCurrentStock(productId, newQuantity);
        
        res.status(201).json(movement);
    } catch (error) {
        console.error('Erreur création mouvement:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// 📈 ROUTE DASHBOARD STATS
app.get('/api/dashboard/stats', authenticateToken, async (req, res) => {
    try {
        const products = await db.getProducts();
        const currentStock = await db.getCurrentStock();
        const movements = await db.getStockMovements();
        
        // Calculs statistiques
        const totalProducts = products.length;
        const totalStockValue = currentStock.reduce((sum, stock) => sum + stock.quantity, 0);
        const lowStockProducts = currentStock.filter(stock => {
            const product = products.find(p => p.id === stock.productId);
            return stock.quantity <= (product?.minimumStock || 0);
        }).length;
        
        const today = new Date();
        const todayMovements = movements.filter(m => {
            const movementDate = new Date(m.createdAt);
            return movementDate.toDateString() === today.toDateString();
        }).length;
        
        res.json({
            totalProducts,
            totalStockValue,
            lowStockProducts,
            todayMovements,
            recentMovements: movements.slice(0, 5)
        });
    } catch (error) {
        console.error('Erreur stats dashboard:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Route par défaut
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Démarrage serveur
app.listen(PORT, () => {
    console.log(`🚀 Serveur MFS SARL démarré sur http://localhost:${PORT}`);
    console.log(`📅 ${new Date().toLocaleString('fr-FR')} - Backend API prêt !`);
});
