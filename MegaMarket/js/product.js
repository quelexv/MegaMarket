import { getProductById } from './api.js';
import { Product, Cart, formatPriceKZT } from './models.js';

document.addEventListener('DOMContentLoaded', async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');

    if (!productId) {
        console.warn('No product ID found in URL. Redirecting to home...');

    }

    try {
        const productData = await getProductById(productId || 1);
        
        const product = new Product(
            productData.id,
            productData.title,
            productData.price,
            productData.description,
            productData.image,
            productData.category
        );

        renderProductPage(product);
    } catch (error) {
        console.error('Error fetching product details:', error);
        const container = document.getElementById('product-container');
        if (container) {
            container.innerHTML = '<p style="text-align: center; margin-top: 40px;">Ошибка загрузки данных товара. Попробуйте позже.</p>';
        }
    }
});

function renderProductPage(product) {
    const container = document.getElementById('product-container');
    if (!container) return;

    const oldPrice = product.price * 1.15; 

    const thumbnails = [product.image, product.image, product.image]; 

    container.innerHTML = `
        <div class="product-layout">
            <div class="product-gallery">
                <div class="main-image-wrapper">
                    <img src="${product.image}" alt="${product.title}" class="main-image" id="main-image">
                </div>
                <div class="thumbnails">
                    ${thumbnails.map((img, i) => `
                        <div class="thumbnail ${i === 0 ? 'active' : ''}" data-index="${i}">
                            <img src="${img}" alt="Thumbnail ${i+1}">
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <div class="product-details">
                <div class="product-category-label">${product.category}</div>
                <h1 class="product-title-large">${product.title}</h1>
                
                <div class="product-rating-large">
                    <span class="stars">★★★★★</span>
                    <span class="reviews">4.5 (120 reviews)</span>
                </div>
                
                <div class="product-prices">
                    <span class="price-current">${formatPriceKZT(product.price)}</span>
                    <span class="price-old">${formatPriceKZT(oldPrice)}</span>
                </div>
                
                <p class="product-description">${product.description}</p>
                
                <div class="product-actions-large" style="display: flex; flex-direction: column; gap: 12px;">
                    <button id="buy-now-btn" class="btn btn-primary btn-full add-btn-large" style="margin-bottom: 0;">
                        <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="margin-right: 8px;"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                        Купить сейчас
                    </button>
                    <button id="add-to-cart-btn" class="btn btn-outline btn-full add-btn-large" style="margin-bottom: 0;">
                        <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="margin-right: 8px;"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                        Добавить в корзину
                    </button>
                    
                    <div class="secondary-actions" style="margin-top: 4px;">
                        <a href="catalog.html" class="btn btn-outline btn-half">В каталог</a>
                        <a href="cart.html" class="btn btn-outline btn-half">В корзину</a>
                    </div>
                </div>
                
                <div class="product-features-container">
                    <div class="product-features-divider"></div>
                    <div class="product-features">
                        <div class="feature">
                            <svg class="feature-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg>
                            <span>Бесплатная доставка</span>
                        </div>
                        <div class="feature">
                            <svg class="feature-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
                            <span>1 год гарантии</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    const thumbnailElements = container.querySelectorAll('.thumbnail');
    thumbnailElements.forEach(thumb => {
        thumb.addEventListener('click', (e) => {
            const index = e.currentTarget.dataset.index;
            document.getElementById('main-image').src = thumbnails[index];
            
            thumbnailElements.forEach(t => t.classList.remove('active'));
            e.currentTarget.classList.add('active');
        });
    });

    document.getElementById('add-to-cart-btn').addEventListener('click', () => {
        const cart = new Cart();
        cart.addItem(product);
        alert('Товар успешно добавлен в корзину');
    });

    document.getElementById('buy-now-btn').addEventListener('click', () => {
        const currentUserStr = localStorage.getItem('currentUser');
        const userKey = currentUserStr ? JSON.parse(currentUserStr).email : 'guest';

        const orders = JSON.parse(localStorage.getItem('orders') || '{}');
        if (!orders[userKey]) {
            orders[userKey] = [];
        }

        const newOrder = {
            id: '№ ' + Math.floor(1000 + Math.random() * 9000) + '-' + Math.floor(1000 + Math.random() * 9000),
            date: new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }),
            items: [{ product: product, quantity: 1 }],
            total: product.price,
            status: 'В пути',
            timestamp: Date.now()
        };

        orders[userKey].push(newOrder);
        localStorage.setItem('orders', JSON.stringify(orders));

        alert("Заказ успешно оформлен!");
        window.location.href = 'orders.html';
    });
}
