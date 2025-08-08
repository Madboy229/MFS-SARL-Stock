require('dotenv').config();
const path = require('path');
const { sequelize, User, Product, CurrentStock, StockMovement } = require(path.join(__dirname, 'backend', 'database', 'models'));

async function auditDatabase() {
    try {
        await sequelize.authenticate();
        console.log('🔗 Connexion établie');
        
        // Vérifier les produits
        const products = await Product.findAll();
        console.log('\n📦 PRODUITS DANS LA BASE:');
        products.forEach((p, i) => {
            console.log(`   ${i+1}. ${p.name} (${p.category}) - Stock min: ${p.minimumStock}`);
        });
        
        // Vérifier les utilisateurs
        const users = await User.findAll();
        console.log('\n👤 UTILISATEURS:');
        users.forEach(u => {
            console.log(`   - ${u.name} (${u.email}) - Rôle: ${u.role}`);
        });
        
        // Vérifier les mouvements
        const movementCount = await StockMovement.count();
        console.log(`\n📈 MOUVEMENTS DE STOCK: ${movementCount}`);
        
        // Vérifier les stocks actuels
        const stocks = await CurrentStock.findAll({
            include: [{ model: Product, as: 'product' }]
        });
        console.log('\n📊 STOCKS ACTUELS:');
        stocks.forEach(s => {
            console.log(`   - ${s.product.name}: ${s.quantity} ${s.product.unit}`);
        });
        
        console.log('\n✅ Audit terminé');
        
    } catch (error) {
        console.error('❌ Erreur:', error);
    } finally {
        await sequelize.close();
    }
}

auditDatabase();
