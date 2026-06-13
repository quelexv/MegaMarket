import { getProducts } from './api.js';
import { Product } from './models.js';

document.addEventListener('DOMContentLoaded', async () => {
    const container = document.getElementById('catalog-container');
    const filterBtns = document.querySelectorAll('.filter-btn');

    const urlParams = new URLSearchParams(window.location.search);
    const initialCategory = urlParams.get('category') || 'all';
    const searchQuery = urlParams.get('search') ? urlParams.get('search').toLowerCase() : '';

    let allProducts = [];

    try {
        allProducts = await getProducts();
        
        // Map Fake store categories to URL params used in index
        const categoryMap = {
            'electronics': 'electronics',
            'mens-clothing': "men's clothing",
            'womens-clothing': "women's clothing",
            'jewelery': 'jewelery'
        };

        const targetCategory = categoryMap[initialCategory] || initialCategory;

        filterBtns.forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.category === targetCategory) {
                btn.classList.add('active');
            }
        });

        renderGrid(allProducts, targetCategory, searchQuery);

        filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                filterBtns.forEach(b => b.classList.remove('active'));
                e.currentTarget.classList.add('active');
                
                const selectedCat = e.currentTarget.dataset.category;

                const url = new URL(window.location);
                if(selectedCat === 'all') {
                    url.searchParams.delete('category');
                } else {
                    
                    const reverseMap = {
                        "men's clothing": 'mens-clothing',
                        "women's clothing": 'womens-clothing'
                    };
                    url.searchParams.set('category', reverseMap[selectedCat] || selectedCat);
                }
                
                if (searchQuery) {
                    url.searchParams.set('search', urlParams.get('search'));
                }
                window.history.pushState({}, '', url);

                renderGrid(allProducts, selectedCat, searchQuery);
            });
        });

    } catch (err) {
        container.innerHTML = '<p class="error-msg" style="display:block; text-align:center; grid-column: 1/-1;">Ошибка загрузки каталога.</p>';
    }
});

function renderGrid(products, category, search = '') {
    const container = document.getElementById('catalog-container');
    container.innerHTML = '';

    let filtered = category === 'all' 
        ? products 
        : products.filter(p => p.category === category);

    if (search) {
        filtered = filtered.filter(p => 
            p.title.toLowerCase().includes(search) || 
            p.description.toLowerCase().includes(search)
        );
    }

    if (filtered.length === 0) {
        container.innerHTML = '<p style="text-align: center; grid-column: 1/-1;">Товары не найдены.</p>';
        return;
    }

    filtered.forEach(productData => {
        const product = new Product(
            productData.id,
            productData.title,
            productData.price,
            productData.description,
            productData.image,
            productData.category
        );
        container.appendChild(product.renderCard());
    });
}
