// script.js - Main functionality for Kenya Fashion Store - FIXED VERSION

// Initialize everything when page loads
document.addEventListener('DOMContentLoaded', function() {
    console.log("🇰🇪 Fashion Mojisto Kenya - Website Loaded");
    
    // Initialize mobile menu
    initMobileMenu();
    
    // Set up cart icon click
    const cartIcon = document.querySelector('.cart-icon');
    if (cartIcon) {
        cartIcon.addEventListener('click', function(e) {
            e.preventDefault();
            if (typeof openCart === 'function') {
                openCart();
            }
        });
    }
    
    // Check if user is on home page for special features
    if (window.location.pathname.endsWith('index.html') || window.location.pathname === '/') {
        initHomePageFeatures();
    }
    
    // Initialize cart on all pages
    if (typeof initCart === 'function') {
        setTimeout(initCart, 100); // Small delay to ensure cart.js loaded
    }
});

// Mobile menu toggle
function initMobileMenu() {
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    
    if (mobileBtn && navLinks) {
        mobileBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            navLinks.classList.toggle('active');
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!navLinks.contains(e.target) && !mobileBtn.contains(e.target)) {
                navLinks.classList.remove('active');
            }
        });
    }
}

function toggleMenu() {
    const navLinks = document.querySelector('.nav-links');
    if (navLinks) {
        navLinks.classList.toggle('active');
    }
}

// Home page special features
function initHomePageFeatures() {
    // Add scroll animations
    window.addEventListener('scroll', function() {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 50) {
            navbar.style.boxShadow = '0 2px 20px rgba(0,0,0,0.15)';
        } else {
            navbar.style.boxShadow = '0 2px 15px rgba(0,0,0,0.1)';
        }
    });
    
    // Animate elements on scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observe elements to animate
    document.querySelectorAll('.category-card, .benefit, .product-card').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        observer.observe(el);
    });
}

// Helper function to parse price (same as in cart.js)
function parsePrice(price) {
    if (typeof price === 'number') return price;
    if (typeof price === 'string') {
        const cleanPrice = price.replace(/[^\d.-]/g, '');
        const parsed = parseFloat(cleanPrice);
        return isNaN(parsed) ? 0 : parsed;
    }
    return 0;
}

// Get cart total WITH shipping (FIXED VERSION)
function getCartTotal() {
    // Get cart from localStorage if not available globally
    let cart = [];
    try {
        const savedCart = localStorage.getItem('kenyaFashionCart');
        if (savedCart) {
            cart = JSON.parse(savedCart);
        }
    } catch (e) {
        console.error("Error loading cart:", e);
    }
    
    // Calculate subtotal
    let subtotal = 0;
    cart.forEach(item => {
        const itemPrice = parsePrice(item.price);
        subtotal += itemPrice * item.quantity;
    });
    
    // Calculate shipping (same logic as cart.js)
    const shipping = subtotal > 5000 ? 0 : 300; // Free shipping over KES 5,000
    
    // Return total with shipping
    return {
        subtotal: subtotal,
        shipping: shipping,
        total: subtotal + shipping
    };
}

// Get total amount for display
function getTotalAmount() {
    const totals = getCartTotal();
    return totals.total;
}

// M-Pesa payment simulation (for demo)
function simulateMpesaPayment(phone, amount) {
    return new Promise((resolve) => {
        console.log(`📱 Simulating M-Pesa payment of KES ${amount} to ${phone}`);
        
        // Store payment details for success page
        localStorage.setItem('lastPayment', JSON.stringify({
            amount: amount,
            phone: phone,
            timestamp: new Date().toISOString()
        }));
        
        // Simulate API call delay
        setTimeout(() => {
            resolve({
                success: true,
                transactionId: 'MP' + Date.now(),
                message: 'Payment successful via M-Pesa',
                amount: amount
            });
        }, 2000);
    });
}

// Format phone number for Kenya
function formatKenyanPhone(phone) {
    phone = phone.replace(/\D/g, '');
    
    if (phone.startsWith('0')) {
        phone = '254' + phone.substring(1);
    } else if (phone.startsWith('7')) {
        phone = '254' + phone;
    }
    
    if (phone.length === 12 && phone.startsWith('254')) {
        return phone;
    }
    
    return null;
}

// Validate Kenyan phone number
function isValidKenyanPhone(phone) {
    const formatted = formatKenyanPhone(phone);
    return formatted !== null;
}

// Proceed to checkout - FIXED VERSION
function proceedToCheckout() {
    // Get cart from localStorage
    let cart = [];
    try {
        const savedCart = localStorage.getItem('kenyaFashionCart');
        if (savedCart) {
            cart = JSON.parse(savedCart);
        }
    } catch (e) {
        console.error("Error loading cart:", e);
    }
    
    if (cart.length === 0) {
        showNotification('Your cart is empty!', 'error');
        return;
    }
    
    // Calculate total with shipping
    const totals = getCartTotal();
    
    // Save cart and totals for checkout page
    localStorage.setItem('checkoutCart', JSON.stringify(cart));
    localStorage.setItem('checkoutTotals', JSON.stringify(totals));
    
    // Also save for success page
    localStorage.setItem('lastOrderTotal', totals.total.toString());
    
    // Redirect to checkout
    window.location.href = 'checkout.html';
}

// Show notification (if not defined in cart.js)
if (typeof showNotification !== 'function') {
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
        
        // Add animation styles if not present
        if (!document.querySelector('#notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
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
        }
        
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
}

// Make functions available globally
window.toggleMenu = toggleMenu;
window.proceedToCheckout = proceedToCheckout;
window.isValidKenyanPhone = isValidKenyanPhone;
window.formatKenyanPhone = formatKenyanPhone;
window.simulateMpesaPayment = simulateMpesaPayment;
window.getCartTotal = getCartTotal;
window.getTotalAmount = getTotalAmount;
window.showNotification = showNotification;