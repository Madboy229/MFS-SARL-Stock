// Script de débogage pour identifier les erreurs de chargement des stocks
console.log('=== DEBUT DEBUG DASHBOARD ===');

// Test de base
console.log('1. Vérification environnement:');
console.log('- window defined:', typeof window !== 'undefined');
console.log('- document defined:', typeof document !== 'undefined');
console.log('- API defined:', typeof API !== 'undefined');
console.log('- localStorage available:', typeof localStorage !== 'undefined');

// Test token
console.log('2. Vérification authentification:');
const token = localStorage.getItem('token');
console.log('- Token présent:', !!token);
console.log('- Token preview:', token ? token.substring(0, 20) + '...' : 'N/A');

// Test fonction checkAuth
console.log('3. Test checkAuth:');
try {
    const authResult = checkAuth();
    console.log('- checkAuth result:', authResult);
} catch (error) {
    console.error('- checkAuth error:', error);
}

// Test API endpoints
async function debugAPI() {
    console.log('4. Test API endpoints:');
    
    try {
        console.log('- Test login...');
        const loginResult = await API.login('admin@mfs-sarl.com', 'admin123');
        console.log('- Login success:', !!loginResult.token);
        localStorage.setItem('token', loginResult.token);
    } catch (error) {
        console.error('- Login error:', error);
        return;
    }
    
    try {
        console.log('- Test getCurrentStock...');
        const stockResult = await API.getCurrentStock();
        console.log('- Stock success:', Array.isArray(stockResult));
        console.log('- Stock length:', stockResult ? stockResult.length : 'N/A');
        console.log('- Stock sample:', stockResult ? stockResult[0] : 'N/A');
    } catch (error) {
        console.error('- Stock error:', error);
    }
    
    try {
        console.log('- Test getDashboardStats...');
        const statsResult = await API.getDashboardStats();
        console.log('- Stats success:', !!statsResult);
        console.log('- Stats data:', statsResult);
    } catch (error) {
        console.error('- Stats error:', error);
    }
}

// Test DOM elements
console.log('5. Test éléments DOM:');
const elements = [
    'total-products',
    'total-stock', 
    'low-stock',
    'recent-movements',
    'stock-tbody',
    'movements-tbody'
];

elements.forEach(id => {
    const element = document.getElementById(id);
    console.log(`- ${id}:`, element ? 'trouvé' : 'MANQUANT');
});

// Lancer les tests API
if (typeof API !== 'undefined') {
    debugAPI();
} else {
    console.error('API non définie - vérifier le chargement de api.js');
}

console.log('=== FIN DEBUG DASHBOARD ===');
