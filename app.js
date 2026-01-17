// --- MOCK DATABASE ---
const db = {
    products: [
        { id: 1, name: "Minimalist Watch", price: 149, category: "accessories", img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=500&q=60" },
        { id: 2, name: "Leather Tote", price: 289, category: "accessories", img: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=500&q=60" },
        { id: 3, name: "Ceramic Vase", price: 65, category: "home", img: "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=500&q=60" },
        { id: 4, name: "Velvet Armchair", price: 499, category: "home", img: "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=500&q=60" },
        { id: 5, name: "Summer Linen Shirt", price: 89, category: "clothing", img: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=500&q=60" },
        { id: 6, name: "Classic Sunglasses", price: 120, category: "accessories", img: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=500&q=60" },
    ]
};

// --- STATE MANAGEMENT ---
let state = {
    cart: JSON.parse(localStorage.getItem('lux_cart')) || [],
    user: JSON.parse(localStorage.getItem('lux_user')) || null,
    products: db.products
};

// --- ROUTER ---
const app = document.getElementById('app');

function router(route) {
    window.scrollTo(0,0);
    switch(route) {
        case 'home': renderHome(); break;
        case 'shop': renderShop(); break;
        case 'login': renderLogin(); break;
        case 'checkout': renderCheckout(); break;
        default: renderHome();
    }
}

// --- VIEWS ---
function renderHome() {
    app.innerHTML = `
        <header class="hero">
            <div class="hero-content">
                <h1>Redefining Luxury</h1>
                <p>Curated essentials for the modern aesthetic.</p>
                <button class="btn-primary" onclick="router('shop')">Explore Collection</button>
            </div>
        </header>
        <section class="container">
            <h2 class="section-title">New Arrivals</h2>
            <div class="product-grid">
                ${state.products.slice(0, 3).map(p => ProductCard(p)).join('')}
            </div>
        </section>
    `;
}

function renderShop(filter = 'all') {
    const filtered = filter === 'all' ? state.products : state.products.filter(p => p.category === filter);
    
    app.innerHTML = `
        <section class="container">
            <h2 class="section-title">The Collection</h2>
            <div class="filters">
                <button class="filter-btn ${filter === 'all' ? 'active' : ''}" onclick="renderShop('all')">All</button>
                <button class="filter-btn ${filter === 'accessories' ? 'active' : ''}" onclick="renderShop('accessories')">Accessories</button>
                <button class="filter-btn ${filter === 'home' ? 'active' : ''}" onclick="renderShop('home')">Home</button>
                <button class="filter-btn ${filter === 'clothing' ? 'active' : ''}" onclick="renderShop('clothing')">Clothing</button>
            </div>
            <div class="product-grid">
                ${filtered.map(p => ProductCard(p)).join('')}
            </div>
        </section>
    `;
}

function renderLogin() {
    app.innerHTML = `
        <div class="auth-container">
            <h2>Welcome Back</h2>
            <br>
            <form onsubmit="handleLogin(event)">
                <div class="form-group">
                    <label>Email</label>
                    <input type="email" required placeholder="demo@lux.com">
                </div>
                <div class="form-group">
                    <label>Password</label>
                    <input type="password" required placeholder="******">
                </div>
                <button type="submit" class="btn-primary full-width">Sign In</button>
            </form>
            <p style="margin-top:1rem; font-size:0.9rem; color:#666;">Note: This is a demo. Any input logs you in.</p>
        </div>
    `;
}

// --- COMPONENTS ---
function ProductCard(product) {
    return `
        <div class="product-card">
            <div class="product-img-wrapper">
                <img src="${product.img}" alt="${product.name}" class="product-img">
            </div>
            <div class="product-details">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-price">$${product.price}</p>
                <button class="btn-outline" onclick="addToCart(${product.id})">Add to Bag</button>
            </div>
        </div>
    `;
}

// --- LOGIC ---

// Cart Functions
function addToCart(id) {
    const product = state.products.find(p => p.id === id);
    const existing = state.cart.find(i => i.id === id);
    
    if(existing) existing.qty++;
    else state.cart.push({...product, qty: 1});

    updateCart();
    showToast(`Added ${product.name} to bag`);
    toggleCart(true); // Open cart on add
}

function removeFromCart(id) {
    state.cart = state.cart.filter(item => item.id !== id);
    updateCart();
}

function updateCart() {
    localStorage.setItem('lux_cart', JSON.stringify(state.cart));
    document.getElementById('cart-count').innerText = state.cart.reduce((a, b) => a + b.qty, 0);
    
    const total = state.cart.reduce((a, b) => a + (b.price * b.qty), 0);
    document.getElementById('cart-total-price').innerText = '$' + total.toFixed(2);
    
    const cartItems = document.getElementById('cart-items');
    if(state.cart.length === 0) {
        cartItems.innerHTML = '<p style="text-align:center; padding:2rem; color:#999;">Your bag is empty.</p>';
    } else {
        cartItems.innerHTML = state.cart.map(item => `
            <div class="cart-item">
                <img src="${item.img}">
                <div>
                    <h4>${item.name}</h4>
                    <p>$${item.price} x ${item.qty}</p>
                    <small onclick="removeFromCart(${item.id})" style="color:red; cursor:pointer;">Remove</small>
                </div>
            </div>
        `).join('');
    }
}

// UI Functions
function toggleCart(forceOpen = null) {
    const sidebar = document.querySelector('.cart-sidebar');
    const overlay = document.querySelector('.cart-overlay');
    const isOpen = forceOpen !== null ? forceOpen : !sidebar.classList.contains('open');
    
    if(isOpen) {
        sidebar.classList.add('open');
        overlay.classList.add('open');
    } else {
        sidebar.classList.remove('open');
        overlay.classList.remove('open');
    }
}

function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.innerText = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

// Auth Logic (Mock)
function handleLogin(e) {
    e.preventDefault();
    state.user = { name: "Demo User", email: "demo@lux.com" };
    localStorage.setItem('lux_user', JSON.stringify(state.user));
    router('home');
    showToast("Welcome back, Demo User");
    checkAuth();
}

function checkAuth() {
    const link = document.getElementById('auth-link');
    if(state.user) {
        link.innerText = "Logout";
        link.onclick = () => {
            state.user = null;
            localStorage.removeItem('lux_user');
            checkAuth();
            showToast("Logged out");
        };
    } else {
        link.innerText = "Login";
        link.onclick = () => router('login');
    }
}

function checkout() {
    if(state.cart.length === 0) return showToast("Cart is empty");
    if(!state.user) {
        showToast("Please login to checkout");
        return router('login');
    }
    alert("Thank you for your order! (Demo Checkout)");
    state.cart = [];
    updateCart();
    toggleCart(false);
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    router('home');
    updateCart();
    checkAuth();
});
