import { Cart, formatPriceKZT } from './models.js';

document.addEventListener('DOMContentLoaded', () => {
    const cart = new Cart();
    renderCartPage(cart);

    window.addEventListener('cartUpdated', () => {
        cart.loadFromStorage();
        renderCartPage(cart);
    });
});

function renderCartPage(cart) {
    const container = document.getElementById('cart-container');
    if (!container) return;

    if (cart.items.length === 0) {
        container.innerHTML = `
            <div class="empty-cart">
                <h2>Ваша корзина пуста</h2>
                <p class="text-muted" style="margin-top: 12px;">Перейдите в каталог, чтобы найти нужные товары.</p>
                <a href="catalog.html" class="btn-back-catalog" style="display: inline-block; min-width: 200px;">В каталог</a>
            </div>
        `;
        return;
    }

    const totalItemsCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cart.getTotal();
    
    const discount = subtotal > 0 ? (subtotal * 0.05) : 0; 
    const finalTotal = subtotal - discount;

    let itemsHtml = cart.items.map(item => `
        <div class="cart-item">
            <img src="${item.product.image}" alt="${item.product.title}" class="cart-item-image">
            <div class="cart-item-details">
                <h3 class="cart-item-title">${item.product.title}</h3>
                <p class="cart-item-category">${item.product.category}</p>
                <div class="cart-item-price">${formatPriceKZT(item.product.price)}</div>
            </div>
            
            <div class="cart-item-actions">
                <button class="btn-icon btn-remove" data-id="${item.product.id}">
                    <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                </button>
                <div class="quantity-control">
                    <button class="btn-qty btn-qty-minus" data-id="${item.product.id}">-</button>
                    <span class="qty-value">${item.quantity}</span>
                    <button class="btn-qty btn-qty-plus" data-id="${item.product.id}">+</button>
                </div>
            </div>
        </div>
    `).join('');

    container.innerHTML = `
        <div class="cart-layout">
            <div class="cart-items-list">
                ${itemsHtml}
            </div>
            
            <div class="cart-summary">
                <h2 class="summary-title">Детали заказа</h2>
                
                <div class="summary-row">
                    <span>Товары (${totalItemsCount})</span>
                    <span>${formatPriceKZT(subtotal)}</span>
                </div>
                
                <div class="summary-row">
                    <span>Доставка</span>
                    <span class="text-primary">Бесплатно</span>
                </div>
                
                <div class="summary-row summary-discount">
                    <span>Скидка</span>
                    <span>-${formatPriceKZT(discount)}</span>
                </div>
                
                <div class="summary-total">
                    <span class="summary-total-label">Итоговая<br>сумма:</span>
                    <span class="summary-total-value">${formatPriceKZT(finalTotal)}</span>
                </div>
                
                <button id="checkout-btn" class="btn btn-primary btn-full checkout-btn">
                    Оформить заказ <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="margin-left: 8px"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                </button>
                
                <a href="catalog.html" class="btn-back-catalog">В каталог</a>
            </div>
        </div>
    `;

    attachCartListeners(cart);
}

function attachCartListeners(cart) {
    // Remove
    document.querySelectorAll('.btn-remove').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = Number(e.currentTarget.dataset.id);
            cart.removeItem(id);
            renderCartPage(cart);
        });
    });

    document.querySelectorAll('.btn-qty-minus').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = Number(e.currentTarget.dataset.id);
            const item = cart.items.find(i => i.product.id === id);
            if (item && item.quantity > 1) {
                item.quantity -= 1;
                cart.saveToStorage();
                renderCartPage(cart);
            } else if (item && item.quantity === 1) {
                cart.removeItem(id);
                renderCartPage(cart);
            }
        });
    });

    document.querySelectorAll('.btn-qty-plus').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = Number(e.currentTarget.dataset.id);
            const item = cart.items.find(i => i.product.id === id);
            if (item) {
                item.quantity += 1;
                cart.saveToStorage();
                renderCartPage(cart);
            }
        });
    });

    document.getElementById('checkout-btn')?.addEventListener('click', () => {
        if (cart.items.length === 0) return;

        const currentUserStr = localStorage.getItem('currentUser');
        const userKey = currentUserStr ? JSON.parse(currentUserStr).email : 'guest';

        const orders = JSON.parse(localStorage.getItem('orders') || '{}');
        if (!orders[userKey]) {
            orders[userKey] = [];
        }

        const newOrder = {
            id: '№ ' + Math.floor(1000 + Math.random() * 9000) + '-' + Math.floor(1000 + Math.random() * 9000),
            date: new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }),
            items: cart.items,
            total: cart.getTotal(),
            status: 'В пути',
            timestamp: Date.now()
        };

        orders[userKey].push(newOrder);
        localStorage.setItem('orders', JSON.stringify(orders));

        cart.items = [];
        cart.saveToStorage();

        alert("Заказ оформлен!");
        window.location.href = 'orders.html';
    });
}
