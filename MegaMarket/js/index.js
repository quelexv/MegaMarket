import { getProducts } from './api.js';
import { Product } from './models.js';

document.addEventListener('DOMContentLoaded', async () => {
    const hitsContainer = document.getElementById('hits-container');
    
    try {
        const products = await getProducts();
        
        const hits = products.slice(0, 4);
        
        hitsContainer.innerHTML = '';
        hits.forEach(productData => {
            const product = new Product(
                productData.id,
                productData.title,
                productData.price,
                productData.description,
                productData.image,
                productData.category
            );
            hitsContainer.appendChild(product.renderCard());
        });
    } catch(err) {
        hitsContainer.innerHTML = '<p class="error-msg" style="display:block;">Ошибка загрузки хитов продаж.</p>';
    }
});
