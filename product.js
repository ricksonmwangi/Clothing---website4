// products.js - Load and display products from Firebase
let allProducts = [];

// Format KES prices
function formatKES(amount) {
    if (typeof amount !== 'number') {
        amount = parseFloat(amount) || 0;
    }
    return 'KES ' + amount.toLocaleString('en-KE');
}

// Load products from Firebase
async function loadProducts() {
    console.log("🔄 Loading products from Firebase...");
    
    const productsGrid = document.getElementById('productsGrid');
    if (!productsGrid) return;
    
    // Show loading
    productsGrid.innerHTML = `
        <div class="loading" style="grid-column: 1 / -1; text-align: center; padding: 50px;">
            <div class="spinner"></div>
            <p>Loading products...</p>
        </div>
    `;
    
    try {
        // Get products from Firestore
        const productsSnapshot = await db.collection("products").get();
        
        // Clear loading
        productsGrid.innerHTML = '';
        
        // Store all products for filtering
        allProducts = [];
        
        // Display each product
        productsSnapshot.forEach(doc => {
            const product = {
                id: doc.id,
                ...doc.data()
            };
            allProducts.push(product);
            displayProduct(product);
        });
        
        // Update cart count
        updateCartCount();
        
        console.log(`✅ Loaded ${allProducts.length} products`);
        
    } catch (error) {
        console.error("❌ Error loading products:", error);
        
        // Show error message
        productsGrid.innerHTML = `
            <div class="error" style="grid-column: 1 / -1; text-align: center; padding: 50px; color: #D62B2C;">
                <i class="fas fa-exclamation-triangle" style="font-size: 48px; margin-bottom: 20px;"></i>
                <h3>Could not load products</h3>
                <p>Please check your internet connection</p>
                <button onclick="loadProducts()" style="margin-top: 20px; padding: 10px 20px; background: #D62B2C; color: white; border: none; border-radius: 5px; cursor: pointer;">
                    Try Again
                </button>
            </div>
        `;
    }
}

// Display a single product
function displayProduct(product) {
    const productsGrid = document.getElementById('productsGrid');
    if (!productsGrid) return;
    
    const productCard = document.createElement('div');
    productCard.className = 'product-card';
    productCard.dataset.id = product.id;
    productCard.dataset.category = product.category;
    
    // Check if product is low in stock
    const isLowStock = product.stock < 10;
    const isOutOfStock = product.stock === 0;
    
    productCard.innerHTML = `
        ${isLowStock && !isOutOfStock ? '<div class="product-badge">Low Stock</div>' : ''}
        ${isOutOfStock ? '<div class="product-badge" style="background: #666;">Out of Stock</div>' : ''}
        
        <img src="${product.image || 'https://via.placeholder.com/300x400'}" 
             alt="${product.name}" 
             class="product-image"
             onerror="this.src='https://via.placeholder.com/300x400?text=No+Image'">
        
        <div class="product-info">
            <h3 class="product-title">${product.name}</h3>
            <p class="product-price">${formatKES(product.price)}</p>
            
            ${product.description ? `<p style="color: #666; font-size: 14px; margin-bottom: 15px;">${product.description.substring(0, 80)}...</p>` : ''}
            
            <div class="product-actions">
                ${isOutOfStock ? 
                    `<button class="btn-view" disabled style="width: 100%; opacity: 0.5;">Out of Stock</button>` :
                    `<button class="btn-add-cart" onclick="addToCart('${product.id}')">
                        <i class="fas fa-shopping-cart"></i> Add to Cart
                    </button>
                    <button class="btn-view" onclick="viewProduct('${product.id}')">
                        <i class="fas fa-eye"></i>
                    </button>`
                }
            </div>
            
            ${isLowStock && !isOutOfStock ? 
                `<p style="color: #ff6b6b; font-size: 12px; margin-top: 10px;"><i class="fas fa-exclamation-circle"></i> Only ${product.stock} left!</p>` : ''}
        </div>
    `;
    
    productsGrid.appendChild(productCard);
}

// View product details
function viewProduct(productId) {
    const product = allProducts.find(p => p.id === productId);
    if (product) {
        // In a real app, this would open a product detail page
        alert(`Product: ${product.name}\nPrice: ${formatKES(product.price)}\nDescription: ${product.description || 'No description'}`);
    }
}

// Filter products by category
function filterProducts(category) {
    const productsGrid = document.getElementById('productsGrid');
    if (!productsGrid) return;
    
    productsGrid.innerHTML = '';
    
    if (category === 'all') {
        allProducts.forEach(displayProduct);
    } else {
        const filtered = allProducts.filter(p => p.category === category);
        if (filtered.length === 0) {
            productsGrid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 50px;">
                    <p>No products found in this category</p>
                </div>
            `;
        } else {
            filtered.forEach(displayProduct);
        }
    }
}

// Search products
function searchProducts(query) {
    const productsGrid = document.getElementById('productsGrid');
    if (!productsGrid || !query) return;
    
    productsGrid.innerHTML = '';
    
    const searchTerm = query.toLowerCase();
    const filtered = allProducts.filter(p => 
        p.name.toLowerCase().includes(searchTerm) || 
        (p.description && p.description.toLowerCase().includes(searchTerm))
    );
    
    if (filtered.length === 0) {
        productsGrid.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 50px;">
                <i class="fas fa-search" style="font-size: 48px; color: #ccc; margin-bottom: 20px;"></i>
                <h3>No products found</h3>
                <p>Try a different search term</p>
            </div>
        `;
    } else {
        filtered.forEach(displayProduct);
    }
}

// Load products when page loads
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('productsGrid')) {
        loadProducts();
    }
});

// Make functions available globally
window.loadProducts = loadProducts;
window.filterProducts = filterProducts;
window.searchProducts = searchProducts;
window.viewProduct = viewProduct;