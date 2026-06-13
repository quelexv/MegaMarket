export const EXCHANGE_RATE = 450;

export const formatPriceKZT = (priceUSD) => {
    return new Intl.NumberFormat('ru-KZ', {
        style: 'currency',
        currency: 'KZT',
        maximumFractionDigits: 0
    }).format(priceUSD * EXCHANGE_RATE);
};

export class Product {
    constructor(id, title, price, description, image, category) {
        this.id = id;
        this.title = title;
        this.price = price;
        this.description = description;
        this.image = image;
        this.category = category;
    }

    renderCard() {
        const card = document.createElement('div');
        card.className = 'product-card';

        const badgeHtml = this.id % 3 === 0 ? '<span class="product-badge sale">Скидка</span>' 
                        : this.id % 5 === 0 ? '<span class="product-badge new">Новинка</span>' 
                        : '';
        
        card.innerHTML = `
            <div class="product-image-wrapper">
                ${badgeHtml}
                <img src="${this.image}" alt="${this.title}" class="product-image">
            </div>
            <h3 class="product-title" title="${this.title}">${this.title}</h3>
            <div class="product-rating">
                <span class="star-icon">★★★★☆</span>
                <span>(124)</span>
            </div>
            <div class="product-price">${formatPriceKZT(this.price)}</div>
            <a href="product.html?id=${this.id}" class="btn-details">Подробнее</a>
        `;
        return card;
    }
}

export class User {
    constructor(email, password, name) {
        this.email = email;
        this.password = password;
        this.name = name;
    }
}

export class CartItem {
    constructor(product, quantity = 1) {
        this.product = product;
        this.quantity = quantity;
    }
}

export class Cart {
    constructor() {
        this.items = [];
        this.loadFromStorage();
    }

    addItem(product) {
        const existingItem = this.items.find(item => item.product.id === product.id);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.items.push(new CartItem(product));
        }
        this.saveToStorage();
    }

    removeItem(productId) {
        this.items = this.items.filter(item => item.product.id !== productId);
        this.saveToStorage();
    }

    getTotal() {
        return this.items.reduce((total, item) => total + (item.product.price * item.quantity), 0);
    }

    saveToStorage() {
        localStorage.setItem('cart', JSON.stringify(this.items));
        
        window.dispatchEvent(new Event('cartUpdated'));
    }

    loadFromStorage() {
        const stored = localStorage.getItem('cart');
        if (stored) {
            this.items = JSON.parse(stored);
        }
    }
}
