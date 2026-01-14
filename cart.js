// cart.js - Shopping Cart System for Kenya Store
let cart = [];

// Initialize cart from localStorage
function initCart() {
    const savedCart = localStorage.getItem('kenyaFashionCart');
    if (savedCart) {
        try {
            cart = JSON.parse(savedCart);
            console.log(`🛒 Loaded ${cart.length} items from cart`);
        } catch (error) {
            console.error("Error loading cart:", error);
            cart = [];
        }
    }
    updateCartDisplay();
}

// Add item to cart
async function addToCart(productId) {
    try {
        // Get product from Firebase
        const productDoc = await db.collection("products").doc(productId).get();
        
        if (!productDoc.exists) {
            alert("Product not found!");
            return;
        }
        
        const product = productDoc.data();
        
        // Check stock
        if (product.stock < 1) {
            alert("Sorry, this product is out of stock!");
            return;
        }
        
        // Check if already in cart
        const existingItem = cart.find(item => item.id === productId);
        
        if (existingItem) {
            // Check if we have enough stock
            if (existingItem.quantity >= product.stock) {
                alert(`Only ${product.stock} items available in stock!`);
                return;
            }
            existingItem.quantity += 1;
        } else {
            cart.push({
                id: productId,
                name: product.name,
                price: product.price,
                image: product.image,
                quantity: 1
            });
        }
        
        // Save to localStorage
        saveCart();
        
        // Update display
        updateCartDisplay();
        
        // Show success message
        showNotification(`${product.name} added to cart!`, 'success');
        
    } catch (error) {
        console.error("Error adding to cart:", error);
        showNotification("Failed to add item to cart", 'error');
    }
}

// Remove item from cart
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartDisplay();
    showNotification("Item removed from cart", 'info');
}

// Update item quantity
function updateQuantity(productId, newQuantity) {
    if (newQuantity < 1) {
        removeFromCart(productId);
        return;
    }
    
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity = newQuantity;
        saveCart();
        updateCartDisplay();
    }
}

// Save cart to localStorage
function saveCart() {
    localStorage.setItem('kenyaFashionCart', JSON.stringify(cart));
}

// Update cart display
function updateCartDisplay() {
    // Update cart count in header
    updateCartCount();
    
    // Update cart sidebar if open
    updateCartSidebar();
    
    // Update cart page if open
    updateCartPage();
}

// Update cart count in header
function updateCartCount() {
    const cartCount = document.getElementById('cartCount');
    if (cartCount) {
        const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
        cartCount.textContent = totalItems;
        cartCount.style.display = totalItems > 0 ? 'flex' : 'none';
    }
}

// Update cart sidebar
function updateCartSidebar() {
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    
    if (!cartItems || !cartTotal) return;
    
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-bag"></i>
                <p>Your cart is empty</p>
                <a href="shop.html" class="btn-primary">Start Shopping</a>
            </div>
        `;
        cartTotal.textContent = 'KES 0';
        return;
    }
    
    // Calculate total
    let total = 0;
    let itemsHTML = '';
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        itemsHTML += `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}" class="cart-item-img">
                <div class="cart-item-details">
                    <h4 class="cart-item-title">${item.name}</h4>
                    <p class="cart-item-price">KES ${item.price.toLocaleString('en-KE')}</p>
                    <div class="cart-item-controls">
                        <button class="quantity-btn" onclick="updateQuantity('${item.id}', ${item.quantity - 1})">-</button>
                        <span class="quantity">${item.quantity}</span>
                        <button class="quantity-btn" onclick="updateQuantity('${item.id}', ${item.quantity + 1})">+</button>
                        <button class="remove-item" onclick="removeFromCart('${item.id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
    
    cartItems.innerHTML = itemsHTML;
    cartTotal.textContent = `KES ${total.toLocaleString('en-KE')}`;
}

// Update cart page
function updateCartPage() {
    if (!window.location.pathname.includes('cart.html')) return;
    
    const cartContainer = document.getElementById('cartPageItems');
    const cartPageTotal = document.getElementById('cartPageTotal');
    const cartSubtotal = document.getElementById('cartSubtotal');
    const cartShipping = document.getElementById('cartShipping');
    
    if (!cartContainer) return;
    
    if (cart.length === 0) {
        cartContainer.innerHTML = `
            <div class="empty-cart-page">
                <i class="fas fa-shopping-cart" style="font-size: 80px; color: #ccc; margin-bottom: 20px;"></i>
                <h2>Your cart is empty</h2>
                <p>Add some items to get started</p>
                <a href="shop.html" class="btn-primary" style="margin-top: 20px; display: inline-block;">Continue Shopping</a>
            </div>
        `;
        if (cartPageTotal) cartPageTotal.textContent = 'KES 0';
        if (cartSubtotal) cartSubtotal.textContent = 'KES 0';
        if (cartShipping) cartShipping.textContent = 'KES 0';
        return;
    }
    
    let subtotal = 0;
    let itemsHTML = '';
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        
        itemsHTML += `
            <div class="cart-page-item">
                <div class="cart-page-item-content">
                    <img src="${item.image}" alt="${item.name}">
                    <div class="cart-page-item-details">
                        <h4>${item.name}</h4>
                        <p>KES ${item.price.toLocaleString('en-KE')}</p>
                        <div class="cart-page-item-controls">
                            <button onclick="updateQuantity('${item.id}', ${item.quantity - 1})">-</button>
                            <span>${item.quantity}</span>
                            <button onclick="updateQuantity('${item.id}', ${item.quantity + 1})">+</button>
                            <button onclick="removeFromCart('${item.id}')" class="remove-btn">
                                <i class="fas fa-trash"></i> Remove
                            </button>
                        </div>
                    </div>
                    <div class="cart-page-item-total">
                        <p>KES ${itemTotal.toLocaleString('en-KE')}</p>
                    </div>
                </div>
            </div>
        `;
    });
    
    cartContainer.innerHTML = itemsHTML;
    
    // Calculate totals
    const shipping = subtotal > 5000 ? 0 : 300; // Free shipping over KES 5,000
    const total = subtotal + shipping;
    
    if (cartSubtotal) cartSubtotal.textContent = `KES ${subtotal.toLocaleString('en-KE')}`;
    if (cartShipping) cartShipping.textContent = shipping === 0 ? 'FREE' : `KES ${shipping.toLocaleString('en-KE')}`;
    if (cartPageTotal) cartPageTotal.textContent = `KES ${total.toLocaleString('en-KE')}`;
}

// Open/close cart sidebar
function openCart() {
    document.getElementById('cartSidebar').classList.add('open');
    updateCartSidebar();
}

function closeCart() {
    document.getElementById('cartSidebar').classList.remove('open');
}

// Show notification
function showNotification(message, type = 'success') {
    // Remove existing notifications
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();
    
    // Create notification
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#f44336' : '#2196F3'};
        color: white;
        padding: 15px 25px;
        border-radius: 5px;
        display: flex;
        align-items: center;
        gap: 10px;
        z-index: 3000;
        animation: slideIn 0.3s ease;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Initialize cart when page loads
document.addEventListener('DOMContentLoaded', initCart);

// Make functions available globally
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.updateQuantity = updateQuantity;
window.openCart = openCart;
window.closeCart = closeCart;
window.showNotification = showNotification;