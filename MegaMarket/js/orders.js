import { formatPriceKZT, Cart } from './models.js';

document.addEventListener('DOMContentLoaded', () => {
    renderOrdersPage('all');

    const tabs = document.querySelectorAll('.status-item');
    const statuses = ['all', 'delivered', 'transit'];

    tabs.forEach((tab, index) => {
        tab.style.cursor = 'pointer'; 
        tab.addEventListener('click', (e) => {
            tabs.forEach(t => t.classList.remove('active'));
            e.currentTarget.classList.add('active');
            renderOrdersPage(statuses[index]);
        });
    });
});

function renderOrdersPage(filterStatus = 'all') {
    const container = document.getElementById('orders-container');
    if (!container) return;

    const currentUserStr = localStorage.getItem('currentUser');
    const userKey = currentUserStr ? JSON.parse(currentUserStr).email : 'guest';

    const allOrders = JSON.parse(localStorage.getItem('orders') || '{}');
    const userOrders = allOrders[userKey] || [];

    let ordersUpdated = false;
    const now = Date.now();
    userOrders.forEach(order => {
        if (order.status === 'В пути' && order.timestamp) {
            
            if (now - order.timestamp >= 60000) {
                order.status = 'Доставлено';
                ordersUpdated = true;
            }
        }
    });

    if (ordersUpdated) {
        allOrders[userKey] = userOrders;
        localStorage.setItem('orders', JSON.stringify(allOrders));
    }

    const totalCount = userOrders.length;
    const deliveredCount = userOrders.filter(o => o.status === 'Доставлено').length;
    const inTransitCount = userOrders.filter(o => o.status === 'В пути').length;

    const badges = document.querySelectorAll('.status-badge');
    if (badges.length >= 3) {
        badges[0].textContent = totalCount;
        badges[1].textContent = deliveredCount;
        badges[2].textContent = inTransitCount;
    }

    let sortedOrders = [...userOrders].reverse();

    if (filterStatus === 'transit') {
        sortedOrders = sortedOrders.filter(o => o.status === 'В пути');
    } else if (filterStatus === 'delivered') {
        sortedOrders = sortedOrders.filter(o => o.status === 'Доставлено');
    }

    if (sortedOrders.length === 0) {
        container.innerHTML = `
            <div class="empty-orders" style="background: var(--bg-card); padding: 60px; border-radius: var(--radius-xl); text-align: center; box-shadow: var(--shadow-sm); display: flex; flex-direction: column; justify-content: center; align-items: center; min-height: 400px; width: 100%;">
                <h2 style="font-size: 24px; font-weight: 700;">Нет заказов в этой категории</h2>
                <p class="text-muted mt-4">Но вы можете это исправить, перейдя в каталог.</p>
                <a href="catalog.html" class="btn btn-primary" style="margin-top: 24px;">Перейти к покупкам</a>
            </div>
        `;
        return;
    }

    const ordersHtml = sortedOrders.map(order => {
        const tagClass = order.status === 'В пути' ? 'tag-transit' : 'tag-delivered';
        const iconSvg = order.status === 'В пути' 
            ? `<svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>`
            : `<svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>`;

        return `
        <div class="order-card">
            <div class="order-header">
                <div class="order-header-info">
                    <h3 class="order-id">Заказ ${order.id}</h3>
                    <span class="order-date">от ${order.date}</span>
                </div>
                <div class="order-status ${tagClass}">
                    ${iconSvg}
                    ${order.status}
                </div>
            </div>
            
            <div class="order-items">
                ${order.items.map(item => {
                    const shortTitle = item.product.title.length > 50 
                        ? item.product.title.substring(0, 50) + '...' 
                        : item.product.title;
                    return `
                    <div class="order-item-row">
                        <img src="${item.product.image}" alt="${item.product.title}" class="order-item-image">
                        <div class="order-item-details">
                            <h4 class="order-item-title" title="${item.product.title}">${shortTitle}</h4>
                            <p class="order-item-category">${item.product.category}</p>
                        </div>
                        <div class="order-item-price-col">
                            <div class="order-item-price">${formatPriceKZT(item.product.price)}</div>
                            <div class="order-item-qty">${item.quantity} шт.</div>
                        </div>
                    </div>
                    `;
                }).join('')}
            </div>
            
            <div class="order-footer">
                <div class="order-total-text">Итого: ${formatPriceKZT(order.total)}</div>
            </div>
        </div>
        `;
    }).join('');

    container.innerHTML = ordersHtml;
}
