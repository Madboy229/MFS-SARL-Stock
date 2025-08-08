const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const path = require('path');
const cors = require('cors');
const nodemailer = require('nodemailer');
require('dotenv').config();

const { sequelize, User, Product, CurrentStock, StockMovement } = require('./database/models');

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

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
        
        const user = await User.findOne({ where: { email } });
        
        if (!user || !await bcrypt.compare(password, user.password)) {
            return res.status(401).json({ error: 'Identifiants invalides' });
        }

        const token = jwt.sign(
            { 
                id: user.id, 
                email: user.email, 
                role: user.role,
                name: user.name 
            },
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

        const user = await User.findByPk(userId);

        if (!user || !await bcrypt.compare(currentPassword, user.password)) {
            return res.status(400).json({ error: 'Mot de passe actuel incorrect' });
        }

        const hashedNewPassword = await bcrypt.hash(newPassword, 10);
        await user.update({ password: hashedNewPassword });

        res.json({ message: 'Mot de passe modifié avec succès' });
    } catch (error) {
        console.error('Erreur changement mot de passe:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// 📦 ROUTES PRODUITS
app.get('/api/products', authenticateToken, async (req, res) => {
    try {
        const products = await Product.findAll({
            include: [
                {
                    model: User,
                    as: 'creator',
                    attributes: ['name', 'email']
                },
                {
                    model: CurrentStock,
                    as: 'currentStock',
                    attributes: ['quantity']
                }
            ],
            order: [['createdAt', 'DESC']]
        });

        res.json(products);
    } catch (error) {
        console.error('Erreur récupération produits:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

app.post('/api/products', authenticateToken, async (req, res) => {
    try {
        const { name, category, unit, minimumStock, minStock } = req.body;
        
        // Gérer les deux noms de champs possibles avec validation stricte
        const stockMin = minimumStock || minStock || 0;
        const stockMinParsed = parseInt(stockMin);
        const stockMinFinal = isNaN(stockMinParsed) ? 0 : stockMinParsed;
        
        const product = await Product.create({
            name,
            category,
            unit,
            minimumStock: stockMinFinal,
            createdBy: req.user.id
        });

        // Initialiser le stock à 0
        await CurrentStock.create({
            productId: product.id,
            quantity: 0
        });
        
        res.status(201).json(product);
    } catch (error) {
        console.error('Erreur création produit:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

app.put('/api/products/:id', authenticateToken, async (req, res) => {
    try {
        const productId = req.params.id;
        const updateData = req.body;

        const product = await Product.findByPk(productId);
        if (!product) {
            return res.status(404).json({ error: 'Produit non trouvé' });
        }

        await product.update(updateData);
        res.json({ message: 'Produit modifié avec succès', product });
    } catch (error) {
        console.error('Erreur modification produit:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

app.delete('/api/products/:id', authenticateToken, async (req, res) => {
    try {
        const productId = req.params.id;
        
        const product = await Product.findByPk(productId);
        if (!product) {
            return res.status(404).json({ error: 'Produit non trouvé' });
        }

        // Supprimer le stock actuel et les mouvements associés
        await CurrentStock.destroy({ where: { productId } });
        await StockMovement.destroy({ where: { productId } });
        await product.destroy();
        
        res.json({ message: 'Produit supprimé avec succès' });
    } catch (error) {
        console.error('Erreur suppression produit:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// 📊 ROUTES STOCK
app.get('/api/stock/current', authenticateToken, async (req, res) => {
    try {
        const currentStock = await CurrentStock.findAll({
            include: [
                {
                    model: Product,
                    as: 'product',
                    attributes: ['id', 'name', 'category', 'unit', 'minimumStock']
                }
            ],
            order: [['updatedAt', 'DESC']]
        });

        const stockWithDetails = currentStock.map(stock => ({
            productId: stock.productId,
            productName: stock.product.name,
            productCategory: stock.product.category,
            unit: stock.product.unit,
            quantity: stock.quantity,
            minimumStock: stock.product.minimumStock,
            isLowStock: stock.quantity <= stock.product.minimumStock,
            updatedAt: stock.updatedAt
        }));

        res.json(stockWithDetails);
    } catch (error) {
        console.error('Erreur récupération stock:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

app.get('/api/stock/movements', authenticateToken, async (req, res) => {
    try {
        const { user: userId, startDate, endDate, productId, limit = 50 } = req.query;
        
        let whereClause = {};
        
        if (userId) whereClause.userId = userId;
        if (productId) whereClause.productId = productId;
        if (startDate && endDate) {
            whereClause.createdAt = {
                [sequelize.Sequelize.Op.between]: [new Date(startDate), new Date(endDate)]
            };
        }

        const movements = await StockMovement.findAll({
            where: whereClause,
            include: [
                {
                    model: Product,
                    as: 'product',
                    attributes: ['name', 'category', 'unit']
                },
                {
                    model: User,
                    as: 'user',
                    attributes: ['name', 'email', 'role']
                }
            ],
            order: [['createdAt', 'DESC']],
            limit: parseInt(limit)
        });

        const formattedMovements = movements.map(movement => ({
            id: movement.id,
            productId: movement.productId,
            productName: movement.product.name,
            productCategory: movement.product.category,
            type: movement.type,
            quantity: movement.quantity,
            reason: movement.reason,
            userId: movement.userId,
            userName: movement.user.name,
            userEmail: movement.user.email,
            userRole: movement.user.role,
            createdAt: movement.createdAt
        }));

        res.json(formattedMovements);
    } catch (error) {
        console.error('Erreur récupération mouvements:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

app.post('/api/stock/movements', authenticateToken, async (req, res) => {
    const transaction = await sequelize.transaction();
    
    try {
        const { productId, type, quantity, reason } = req.body;
        
        // Vérifier que le produit existe
        const product = await Product.findByPk(productId, { transaction });
        if (!product) {
            await transaction.rollback();
            return res.status(404).json({ error: 'Produit non trouvé' });
        }

        // Créer le mouvement
        const movement = await StockMovement.create({
            productId,
            type,
            quantity: parseInt(quantity),
            reason,
            userId: req.user.id
        }, { transaction });

        // Mettre à jour le stock actuel
        const [currentStock] = await CurrentStock.findOrCreate({
            where: { productId },
            defaults: { productId, quantity: 0 },
            transaction
        });

        let newQuantity;
        if (type === 'entry') {
            newQuantity = currentStock.quantity + parseInt(quantity);
        } else {
            newQuantity = Math.max(0, currentStock.quantity - parseInt(quantity));
        }

        await currentStock.update({ quantity: newQuantity }, { transaction });
        
        await transaction.commit();
        
        res.status(201).json({
            message: 'Mouvement enregistré avec succès',
            movement: {
                ...movement.dataValues,
                productName: product.name,
                userName: req.user.name
            },
            newStock: newQuantity
        });
    } catch (error) {
        await transaction.rollback();
        console.error('Erreur création mouvement:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// 📈 ROUTE DASHBOARD STATS
app.get('/api/dashboard/stats', authenticateToken, async (req, res) => {
    try {
        const [totalProducts, currentStock, recentMovements] = await Promise.all([
            Product.count(),
            CurrentStock.findAll({
                include: [{
                    model: Product,
                    as: 'product',
                    attributes: ['minimumStock']
                }]
            }),
            StockMovement.findAll({
                include: [
                    {
                        model: Product,
                        as: 'product',
                        attributes: ['name']
                    },
                    {
                        model: User,
                        as: 'user',
                        attributes: ['name', 'role']
                    }
                ],
                order: [['createdAt', 'DESC']],
                limit: 5
            })
        ]);

        const totalStockValue = currentStock.reduce((sum, stock) => sum + stock.quantity, 0);
        const lowStockProducts = currentStock.filter(stock => 
            stock.quantity <= stock.product.minimumStock
        ).length;

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const todayMovements = await StockMovement.count({
            where: {
                createdAt: {
                    [sequelize.Sequelize.Op.between]: [today, tomorrow]
                }
            }
        });

        res.json({
            totalProducts,
            totalStockValue,
            lowStockProducts,
            todayMovements,
            recentMovements: recentMovements.map(m => ({
                id: m.id,
                productName: m.product.name,
                type: m.type,
                quantity: m.quantity,
                userName: m.user.name,
                createdAt: m.createdAt
            }))
        });
    } catch (error) {
        console.error('Erreur stats dashboard:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Configuration Nodemailer avec compte de test
let transporter;

// Création d'un compte de test automatique
const setupTransporter = async () => {
    try {
        // Créer un compte de test Ethereal
        const testAccount = await nodemailer.createTestAccount();
        
        transporter = nodemailer.createTransport({
            host: 'smtp.ethereal.email',
            port: 587,
            secure: false,
            auth: {
                user: testAccount.user,
                pass: testAccount.pass
            }
        });
        
        console.log('📧 Compte email de test créé:', testAccount.user);
        return transporter;
    } catch (error) {
        console.log('⚠️  Utilisation de la configuration Gmail par défaut');
        // Fallback vers Gmail si Ethereal ne fonctionne pas
        transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER || 'test@gmail.com',
                pass: process.env.EMAIL_PASS || 'testpass'
            }
        });
        return transporter;
    }
};

// Route pour le formulaire de contact
app.post('/api/contact', async (req, res) => {
    try {
        const { name, email, phone, company, message } = req.body;
        
        // Validation des données
        if (!name || !email || !message) {
            return res.status(400).json({ error: 'Nom, email et message sont requis' });
        }
        
        // S'assurer que le transporteur est configuré
        if (!transporter) {
            await setupTransporter();
        }
        
        // Configuration de l'email
        const mailOptions = {
            from: `"Site MFS SARL" <noreply@mfs-sarl.com>`,
            to: 'dadjomeyroll@gmail.com',
            replyTo: email, // Pour pouvoir répondre directement au client
            subject: `Nouveau contact depuis le site MFS SARL - ${name}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
                    <h2 style="color: #2563eb; text-align: center;">Nouveau message de contact</h2>
                    
                    <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin: 20px 0;">
                        <h3 style="margin-top: 0; color: #333;">Informations du contact</h3>
                        <p><strong>Nom:</strong> ${name}</p>
                        <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
                        ${phone ? `<p><strong>Téléphone:</strong> ${phone}</p>` : ''}
                        ${company ? `<p><strong>Entreprise:</strong> ${company}</p>` : ''}
                    </div>
                    
                    <div style="background: #fff; padding: 15px; border: 1px solid #e9ecef; border-radius: 8px;">
                        <h3 style="margin-top: 0; color: #333;">Message</h3>
                        <p style="line-height: 1.6;">${message.replace(/\n/g, '<br>')}</p>
                    </div>
                    
                    <hr style="margin: 20px 0; border: none; border-top: 1px solid #ddd;">
                    <p style="text-align: center; color: #666; font-size: 12px;">
                        Envoyé depuis le site web MFS SARL le ${new Date().toLocaleString('fr-FR')}<br>
                        Pour répondre, cliquez sur "Répondre" - l'email sera envoyé directement au client.
                    </p>
                </div>
            `
        };
        
        // Envoi de l'email
        const info = await transporter.sendMail(mailOptions);
        
        console.log(`📧 Email de contact envoyé:`);
        console.log(`   De: ${email} (${name})`);
        console.log(`   À: dadjomeyroll@gmail.com`);
        console.log(`   Message ID: ${info.messageId}`);
        
        // Si c'est un compte de test, afficher l'URL de prévisualisation
        if (info.preview) {
            console.log(`   👀 Prévisualisation: ${nodemailer.getTestMessageUrl(info)}`);
        }
        
        res.json({ 
            success: true, 
            message: 'Message envoyé avec succès',
            preview: info.preview ? nodemailer.getTestMessageUrl(info) : null
        });
        
    } catch (error) {
        console.error('❌ Erreur envoi email:', error);
        res.status(500).json({ error: 'Erreur lors de l\'envoi du message: ' + error.message });
    }
});

// Route par défaut
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Démarrage serveur avec connexion DB
async function startServer() {
    try {
        await sequelize.authenticate();
        console.log('✅ Connexion PostgreSQL établie.');
        
        // Configurer le transporteur email
        await setupTransporter();
        
        app.listen(PORT, () => {
            console.log(`🚀 Serveur MFS SARL démarré sur http://localhost:${PORT}`);
            console.log(`📅 ${new Date().toLocaleString('fr-FR')} - Backend API prêt !`);
            console.log(`🗄️  Base de données PostgreSQL connectée`);
            console.log(`📧 Service d'email configuré et prêt`);
        });
    } catch (error) {
        console.error('❌ Impossible de se connecter à la base de données:', error);
        process.exit(1);
    }
}

startServer();
