import { Cart } from './models.js';

document.addEventListener('DOMContentLoaded', () => {
    renderHeader();
    updateCartBadge();

    window.addEventListener('cartUpdated', () => {
        updateCartBadge();
    });
});

function renderHeader() {
    const headerContainer = document.getElementById('main-header');
    if (!headerContainer) return;

    const currentUserStr = localStorage.getItem('currentUser');
    const currentUser = currentUserStr ? JSON.parse(currentUserStr) : null;

    const path = window.location.pathname;
    const isCatalog = path.includes('catalog.html');
    const isOrders = path.includes('orders.html');
    const isHome = path.includes('index.html') || path === '/' || (!isCatalog && !isOrders && !path.includes('product.html') && !path.includes('cart.html') && !path.includes('auth.html'));

    headerContainer.innerHTML = `
        <div class="container header-container">
            <a href="index.html" class="logo">MegaMarket</a>
            
            <div class="search-bar">
                <svg class="search-icon" width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                <input type="text" id="global-search" class="search-input" placeholder="Поиск товаров...">
            </div>

            <nav class="nav-links">
                <a href="index.html" class="nav-link ${isHome ? 'active' : ''}">Главная</a>
                <a href="catalog.html" class="nav-link ${isCatalog ? 'active' : ''}">Каталог</a>
                <a href="orders.html" class="nav-link ${isOrders ? 'active' : ''}">Заказы</a>
            </nav>

            <div class="header-actions">
                <a href="cart.html" class="action-btn">
                    <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                    <span id="cart-badge" class="cart-badge" style="display: none;">0</span>
                </a>
                
                ${currentUser ? `
                    <div class="user-menu" style="display: flex; align-items: center; gap: 12px; margin-left: 12px;">
                        <span style="font-size: 14px; font-weight: 600; color: var(--text-main);">Привет, ${currentUser.name}</span>
                        <button id="logout-btn" class="action-btn" title="Выйти" style="color: #ef4444;">
                            <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
                        </button>
                    </div>
                ` : `
                    <a href="auth.html" class="action-btn" title="Вход/Регистрация">
                        <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                    </a>
                `}
            </div>
        </div>
    `;

    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('currentUser');
            window.location.reload();
        });
    }

    const searchInput = document.getElementById('global-search');
    if (searchInput) {
        const params = new URLSearchParams(window.location.search);
        if (params.has('search')) {
            searchInput.value = params.get('search');
        }

        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const query = searchInput.value.trim();
                if (query) {
                    window.location.href = `catalog.html?search=${encodeURIComponent(query)}`;
                } else {
                    window.location.href = 'catalog.html';
                }
            }
        });
    }
}

export function updateCartBadge() {
    const badge = document.getElementById('cart-badge');
    if (!badge) return;

    const cart = new Cart();
    const count = cart.items.reduce((sum, item) => sum + item.quantity, 0);

    if (count > 0) {
        badge.textContent = count > 99 ? '99+' : count;
        badge.style.display = 'flex';
    } else {
        badge.style.display = 'none';
    }
}
