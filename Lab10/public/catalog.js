const productList = document.querySelector('#product-list');
const status = document.querySelector('#catalog-status');
const cardTemplate = document.querySelector('#product-card-template');
const colors = ['warm', 'sage', 'ivory', 'blush'];
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

async function loadCatalog() {
    try {
        const response = await fetch('/products');
        if (!response.ok) throw new Error('Catalog request failed');
        const products = await response.json();
        const cards = products.map((product, index) => {
            const card = cardTemplate.content.firstElementChild.cloneNode(true);
            card.querySelector('.product-media').className = 'product-media ' + colors[index % colors.length];
            card.querySelector('.category').textContent = product.category;
            card.querySelector('h4').textContent = product.name;
            card.querySelector('.price-row strong').textContent = currency.format(product.price);
            return card;
        });
        productList.replaceChildren(...cards);
        status.textContent = cards.length ? '' : 'No products are available.';
    } catch {
        productList.replaceChildren();
        status.textContent = 'Could not load products. Refresh the page to try again.';
    }
}

void loadCatalog();
