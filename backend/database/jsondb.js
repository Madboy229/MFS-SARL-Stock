const fs = require('fs').promises;
const path = require('path');

class JsonDatabase {
    constructor() {
        this.dataPath = path.join(__dirname);
        this.files = {
            users: path.join(this.dataPath, 'users.json'),
            products: path.join(this.dataPath, 'products.json'),
            stockMovements: path.join(this.dataPath, 'stock_movements.json'),
            currentStock: path.join(this.dataPath, 'current_stock.json')
        };
    }

    async readFile(filename) {
        try {
            const data = await fs.readFile(filename, 'utf8');
            return JSON.parse(data);
        } catch (error) {
            console.error(`Erreur lecture ${filename}:`, error);
            return [];
        }
    }

    async writeFile(filename, data) {
        try {
            await fs.writeFile(filename, JSON.stringify(data, null, 2));
            return true;
        } catch (error) {
            console.error(`Erreur écriture ${filename}:`, error);
            return false;
        }
    }

    async getUsers() {
        return await this.readFile(this.files.users);
    }

    async getProducts() {
        return await this.readFile(this.files.products);
    }

    async getStockMovements() {
        return await this.readFile(this.files.stockMovements);
    }

    async getCurrentStock() {
        return await this.readFile(this.files.currentStock);
    }

    async addProduct(product) {
        const products = await this.getProducts();
        products.push(product);
        return await this.writeFile(this.files.products, products);
    }

    async updateProduct(id, updateData) {
        const products = await this.getProducts();
        const index = products.findIndex(p => p.id === id);
        if (index !== -1) {
            products[index] = { ...products[index], ...updateData };
            return await this.writeFile(this.files.products, products);
        }
        return false;
    }

    async deleteProduct(id) {
        const products = await this.getProducts();
        const filteredProducts = products.filter(p => p.id !== id);
        return await this.writeFile(this.files.products, filteredProducts);
    }

    async updateUser(id, updateData) {
        const users = await this.getUsers();
        const index = users.findIndex(u => u.id === id);
        if (index !== -1) {
            users[index] = { ...users[index], ...updateData };
            return await this.writeFile(this.files.users, users);
        }
        return false;
    }

    async addStockMovement(movement) {
        const movements = await this.getStockMovements();
        movements.push(movement);
        return await this.writeFile(this.files.stockMovements, movements);
    }

    async updateCurrentStock(productId, quantity) {
        const currentStock = await this.getCurrentStock();
        const index = currentStock.findIndex(s => s.productId === productId);
        
        if (index !== -1) {
            currentStock[index].quantity = quantity;
            currentStock[index].updatedAt = new Date().toISOString();
        } else {
            currentStock.push({
                productId,
                quantity,
                updatedAt: new Date().toISOString()
            });
        }
        
        return await this.writeFile(this.files.currentStock, currentStock);
    }
}

module.exports = JsonDatabase;
