const API_URL = 'https://fakestoreapi.com';

export async function getProducts() {
    const response = await fetch(`${API_URL}/products`);
    if (!response.ok) throw new Error('Error fetching products');
    return await response.json();
}

export async function getProductById(id) {
    const response = await fetch(`${API_URL}/products/${id}`);
    if (!response.ok) throw new Error('Error fetching product by id');
    return await response.json();
}
