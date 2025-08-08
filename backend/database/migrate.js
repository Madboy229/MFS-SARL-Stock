const bcrypt = require('bcrypt');
const { sequelize, User, Product, CurrentStock, StockMovement } = require('./models');

async function initializeDatabase() {
    try {
        console.log('🔄 Connexion à PostgreSQL...');
        await sequelize.authenticate();
        console.log('✅ Connexion PostgreSQL établie.');

        console.log('🔄 Synchronisation des modèles...');
        await sequelize.sync({ force: true }); // force: true recrée les tables
        console.log('✅ Tables créées avec succès.');

        console.log('🔄 Insertion des données de test...');
        
        // Créer les utilisateurs
        const adminPassword = await bcrypt.hash('admin123', 10);
        const managerPassword = await bcrypt.hash('chef123', 10);

        const admin = await User.create({
            name: 'Administrateur MFS',
            email: 'admin@mfs-sarl.com',
            password: adminPassword,
            role: 'admin'
        });

        const manager1 = await User.create({
            name: 'Chef Magasin 1',
            email: 'chef1@mfs-sarl.com',
            password: managerPassword,
            role: 'manager'
        });

        const manager2 = await User.create({
            name: 'Chef Magasin 2',
            email: 'chef2@mfs-sarl.com',
            password: managerPassword,
            role: 'manager'
        });

        const manager3 = await User.create({
            name: 'Chef Magasin 3',
            email: 'chef3@mfs-sarl.com',
            password: managerPassword,
            role: 'manager'
        });

        console.log('✅ Utilisateurs créés.');

        // Créer les produits (exactement 4 comme demandé : riz, sucre, huile, spaghetti)
        const products = [
            {
                name: 'Riz blanc de qualité',
                category: 'Riz',
                unit: 'sac 25kg',
                minimumStock: 10,
                createdBy: admin.id
            },
            {
                name: 'Sucre blanc cristallisé',
                category: 'Sucre',
                unit: 'sac 50kg',
                minimumStock: 8,
                createdBy: admin.id
            },
            {
                name: 'Huile végétale pure',
                category: 'Huile',
                unit: 'bidon 20L',
                minimumStock: 5,
                createdBy: admin.id
            },
            {
                name: 'Spaghetti premium',
                category: 'Pâtes',
                unit: 'carton 12kg',
                minimumStock: 12,
                createdBy: admin.id
            }
        ];

        const createdProducts = await Product.bulkCreate(products);
        console.log('✅ Produits créés.');

        // Créer les stocks actuels (4 produits)
        const currentStocks = [
            { productId: createdProducts[0].id, quantity: 45 }, // Riz
            { productId: createdProducts[1].id, quantity: 28 }, // Sucre  
            { productId: createdProducts[2].id, quantity: 12 }, // Huile
            { productId: createdProducts[3].id, quantity: 8 }   // Spaghetti (stock faible)
        ];

        await CurrentStock.bulkCreate(currentStocks);
        console.log('✅ Stocks initiaux créés.');

        // Créer quelques mouvements de stock
        const movements = [
            {
                productId: createdProducts[0].id,
                type: 'entry',
                quantity: 50,
                reason: 'Livraison fournisseur',
                userId: admin.id
            },
            {
                productId: createdProducts[0].id,
                type: 'exit',
                quantity: 5,
                reason: 'Vente client',
                userId: manager1.id
            },
            {
                productId: createdProducts[1].id,
                type: 'entry',
                quantity: 20,
                reason: 'Réapprovisionnement',
                userId: admin.id
            },
            {
                productId: createdProducts[1].id,
                type: 'exit',
                quantity: 8,
                reason: 'Commande restaurant',
                userId: manager2.id
            }
        ];

        await StockMovement.bulkCreate(movements);
        console.log('✅ Mouvements de stock créés.');

        console.log('🎉 Base de données initialisée avec succès !');
        console.log('📊 Données de test :');
        console.log('   👤 Admin: admin@mfs-sarl.com / admin123');
        console.log('   👤 Chef1: chef1@mfs-sarl.com / chef123');
        console.log('   👤 Chef2: chef2@mfs-sarl.com / chef123');
        console.log('   👤 Chef3: chef3@mfs-sarl.com / chef123');
        console.log('   📦 4 produits avec stocks initiaux (riz, sucre, huile, spaghetti)');
        console.log('   📈 Quelques mouvements de démonstration');

    } catch (error) {
        console.error('❌ Erreur lors de l\'initialisation:', error);
    } finally {
        await sequelize.close();
    }
}

// Exécuter seulement si ce fichier est lancé directement
if (require.main === module) {
    initializeDatabase();
}

module.exports = { initializeDatabase };
