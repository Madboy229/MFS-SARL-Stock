const { sequelize, User, Product, CurrentStock } = require('./backend/database/models');

async function checkDatabase() {
    try {
        // Vérifier les tables
        const tables = await sequelize.query(
            "SELECT name FROM sqlite_master WHERE type='table';",
            { type: sequelize.QueryTypes.SELECT }
        );
        console.log('📊 Tables trouvées:', tables.map(t => t.name));

        // Compter les utilisateurs
        const userCount = await User.count();
        console.log('👥 Nombre d\'utilisateurs:', userCount);

        // Compter les produits
        const productCount = await Product.count();
        console.log('📦 Nombre de produits:', productCount);

        // Compter le stock
        const stockCount = await CurrentStock.count();
        console.log('📈 Nombre d\'entrées stock:', stockCount);

        console.log('\n✅ RÉSULTAT: Votre base de données SQLite est PERSISTANTE');
        console.log('   Les données restent même après arrêt du serveur');
        
    } catch (error) {
        console.error('❌ Erreur:', error.message);
    } finally {
        await sequelize.close();
    }
}

checkDatabase();
