const db = require('./jsondb');
const bcrypt = require('bcrypt');

// Insérer les utilisateurs par défaut
const insertUsers = async () => {
    const users = [
        { username: 'proprietaire', password: 'admin123', role: 'proprietaire' },
        { username: 'chef1', password: 'chef123', role: 'chef_magasin' },
        { username: 'chef2', password: 'chef123', role: 'chef_magasin' },
        { username: 'chef3', password: 'chef123', role: 'chef_magasin' }
    ];

    for (const user of users) {
        const existingUser = db.getUserByUsername(user.username);
        if (!existingUser) {
            const hash = await bcrypt.hash(user.password, 10);
            db.addUser({
                username: user.username,
                password: hash,
                role: user.role
            });
        }
    }
};

// Insérer les produits de base
const insertProducts = () => {
    const products = [
        { name: 'Riz blanc', category: 'Céréales', unit: 'kg' },
        { name: 'Huile végétale', category: 'Huiles', unit: 'litre' },
        { name: 'Sucre blanc', category: 'Sucrants', unit: 'kg' }
    ];

    const existingProducts = db.getProducts();
    
    products.forEach(product => {
        const exists = existingProducts.find(p => p.name === product.name);
        if (!exists) {
            db.addProduct(product);
        }
    });
};

// Exécuter l'initialisation
const init = async () => {
    try {
        await insertUsers();
        insertProducts();
        console.log('✅ Base de données JSON initialisée avec succès !');
        console.log('📁 Fichiers créés dans le dossier /data');
    } catch (error) {
        console.error('❌ Erreur lors de l\'initialisation :', error);
    }
};

init();
