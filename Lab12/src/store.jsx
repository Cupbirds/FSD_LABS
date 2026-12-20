import { useEffect, useMemo, useState } from 'react';
import { apiErrorMessage, productsApi } from './api.js';



function Header({ count }) {
  return <nav className="navbar"><a className="brand" href="#home"><span className="brand-mark">V</span>Velora</a><div className="nav-links"><a href="#home">Home</a><a href="#products">Shop</a><a href="#reviews">Reviews</a><a href="#cart">Cart <span className="nav-count">{count}</span></a><a className="login-link" href="#account">Login</a></div></nav>;
}

function ProductCard({ product, onAdd, quantity }) {
  return <article className="product-card"><div className={`product-media ${product.tone}`}><span className="media-symbol">âœ¦</span></div><div className="product-body"><span className="category">{product.category}</span><h3>{product.name}</h3><div className="rating">â˜…â˜…â˜…â˜…â˜… <span>{product.rating}</span></div><div className="price-row"><strong>${product.price}</strong><button className="button button-outline" onClick={() => onAdd(product)}>{quantity ? `Add more (${quantity})` : 'Add to cart'}</button></div></div></article>;
}

function CartItem({ item, onChange, onRemove }) {
  return <article className="cart-item"><div className="item-details"><div className={`mini-thumb ${item.tone}`} /><div><h3>{item.name}</h3><small>{item.category} Â· ${item.price} each</small></div></div><div className="quantity"><button aria-label={`Decrease ${item.name} quantity`} onClick={() => onChange(item.id, -1)}>âˆ’</button><span>{item.quantity}</span><button aria-label={`Increase ${item.name} quantity`} onClick={() => onChange(item.id, 1)}>+</button></div><strong className="item-total">${item.price * item.quantity}</strong><button className="remove" onClick={() => onRemove(item.id)} aria-label={`Remove ${item.name}`}>Ã—</button></article>;
}

function Cart({ items, onChange, onRemove, onCheckout }) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal === 0 || subtotal >= 80 ? 0 : 12;
  const tax = Math.round(subtotal * 0.08);
  return <section className="cart-section" id="cart"><div className="cart-list panel"><div className="section-title"><div><span className="eyebrow">Your selection</span><h2>Your cart</h2></div><span className="cart-count">{items.reduce((sum, item) => sum + item.quantity, 0)} items</span></div>{items.length ? items.map(item => <CartItem key={item.id} item={item} onChange={onChange} onRemove={onRemove} />) : <div className="empty-cart"><span>â™¡</span><h3>Your cart is waiting</h3><p>Add something thoughtful from the collection.</p><a className="button button-primary" href="#products">Explore the collection</a></div>}</div><aside className="checkout panel"><span className="eyebrow">Checkout</span><h2>Order summary</h2><div className="summary-line"><span>Subtotal</span><strong>${subtotal}</strong></div><div className="summary-line"><span>Shipping</span><strong>{shipping ? `$${shipping}` : 'Free'}</strong></div><div className="summary-line"><span>Tax</span><strong>${tax}</strong></div><div className="summary-line total"><span>Total</span><strong>${subtotal + shipping + tax}</strong></div><p className="shipping-note">{subtotal >= 80 ? 'Your order qualifies for free shipping.' : `Add $${Math.max(0, 80 - subtotal)} more for free shipping.`}</p><button className="button button-primary checkout-button" disabled={!items.length} onClick={onCheckout}>Proceed to checkout</button></aside></section>;
}

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [cart, setCart] = useState([]);
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState('');
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  useEffect(() => {
    productsApi.list().then(data => setProducts(data.map((product, index) => ({ ...product, rating: ['4.8','4.9','4.7','4.8'][index % 4], tone: ['warm','sage','ivory','blush'][index % 4] })))).catch(error => setApiError(apiErrorMessage(error))).finally(() => setLoading(false));
  }, []);
  const shownProducts = useMemo(() => products.filter(product => `${product.name} ${product.category}`.toLowerCase().includes(query.toLowerCase())), [products, query]);

  function addToCart(product) {
    setCart(current => current.some(item => item.id === product.id)
      ? current.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
      : [...current, { ...product, quantity: 1 }]);
    setNotice(`${product.name} added to your cart`);
    window.setTimeout(() => setNotice(''), 2200);
  }
  function changeQuantity(id, amount) {
    setCart(current => current.map(item => item.id === id ? { ...item, quantity: item.quantity + amount } : item).filter(item => item.quantity > 0));
  }
  function removeItem(id) { setCart(current => current.filter(item => item.id !== id)); }
  function checkout() { setNotice('Thanks! Your checkout is ready.'); window.setTimeout(() => setNotice(''), 2500); }

  return <><Header count={count} /><main id="home"><section className="hero"><div className="hero-copy"><span className="eyebrow">Thoughtful essentials</span><h1>Bring calm to your everyday routine.</h1><p>Curated home, wellness, and lifestyle pieces designed to make your space feel lighter, warmer, and more intentional.</p><a className="button button-primary" href="#products">Shop the collection <span>â†—</span></a><div className="stats"><div><b>5k+</b><small>happy customers</small></div><div><b>4.9/5</b><small>average rating</small></div><div><b>24h</b><small>dispatch</small></div></div></div><div className="hero-art"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="hero-vase"><span>V</span></div><div className="hero-caption"><span>THE SLOW LIVING EDIT</span><b>A softer way to be home.</b></div><span className="hero-stamp">MADE<br/>WITH CARE</span></div></section>
    <div className="benefits"><span>âœ³ &nbsp;Free shipping over $80</span><span>âœ³ &nbsp;Secure checkout</span><span>âœ³ &nbsp;Easy 30-day returns</span></div>
    <section className="products-section" id="products"><div className="section-title"><div><span className="eyebrow">Shop the collection</span><h2>Made for everyday comfort</h2></div><label className="search"><span>âŒ•</span><input aria-label="Search products" placeholder="Find your favourite..." value={query} onChange={event => setQuery(event.target.value)} /></label></div><div>{loading && <p role="status">Loading products…</p>}{apiError && <p role="alert">Could not load products: {apiError}. Start the Nest API and try again.</p>}</div><div className="product-grid">{shownProducts.map(product => <ProductCard key={product.id} product={product} onAdd={addToCart} quantity={cart.find(item => item.id === product.id)?.quantity ?? 0} />)}</div>{shownProducts.length === 0 && <p className="no-results">No products match â€œ{query}â€. Try another search.</p>}</section>
    <section className="quote-section" id="reviews"><span className="eyebrow">Kind words</span><h2>â€œA calm, elevated shopping experience.<br/>The quality matches the feeling.â€</h2><p className="quote-stars">â˜…â˜…â˜…â˜…â˜…</p><span className="quote-author">NADIA R. &nbsp;Â·&nbsp; VERIFIED BUYER</span></section>
    <Cart items={cart} onChange={changeQuantity} onRemove={removeItem} onCheckout={checkout} />
    <section className="account-section" id="account"><div><span className="eyebrow">A little more calm</span><h2>Make room for what matters.</h2><p>Join our community for new arrivals and thoughtful notes for everyday living.</p></div><form onSubmit={event => { event.preventDefault(); setNotice('Youâ€™re on the list. Welcome to Velora!'); }}><label className="sr-only" htmlFor="email">Email address</label><input id="email" type="email" placeholder="Your email address" required /><button className="button button-primary">Join us â†—</button></form></section></main><footer><a className="brand" href="#home"><span className="brand-mark">V</span>Velora</a><span>Â© 2026 Velora. Made for slower living.</span><a href="#products">Shop the collection â†‘</a></footer><div className={`toast ${notice ? 'visible' : ''}`} role="status">{notice}</div></>;
}

export default App;

