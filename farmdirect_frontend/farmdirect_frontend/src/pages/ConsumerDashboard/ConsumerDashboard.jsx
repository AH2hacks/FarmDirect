import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar/Navbar';
import Sidebar from '../../components/Sidebar/Sidebar';
import Card from '../../components/Card/Card';
import Button from '../../components/Button/Button';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { productAPI, cartAPI, orderAPI } from '../../services/api';
import './ConsumerDashboard.css';

export default function ConsumerDashboard() {
    const { t } = useLanguage();
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('marketplace');
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState([]);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cartOpen, setCartOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [sortBy, setSortBy] = useState('newest');
    const [quantities, setQuantities] = useState({});
    const [orderSuccess, setOrderSuccess] = useState(false);

    const sidebarItems = [
        { path: '/buyer/dashboard', label: t('marketplace'), icon: '🛒', exact: true },
        { path: '/buyer/dashboard', label: t('myOrders'), icon: '📋' },
    ];

    useEffect(() => {
        fetchProducts();
        fetchCart();
        fetchOrders();
    }, []);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const res = await productAPI.browseMarketplace({ sort: sortBy });
            setProducts(res.data?.data?.products || []);
        } catch {
            setProducts([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchCart = async () => {
        try {
            const res = await cartAPI.getCart();
            setCart(res.data?.data?.items || []);
        } catch {
            setCart([]);
        }
    };

    const fetchOrders = async () => {
        try {
            const res = await orderAPI.listOrders();
            setOrders(res.data?.data?.orders || []);
        } catch {
            setOrders([]);
        }
    };

    const addToCart = async (productId) => {
        const qty = quantities[productId] || 1;
        try {
            await cartAPI.addToCart(productId, qty);
            await fetchCart();
            setQuantities({ ...quantities, [productId]: 1 });
        } catch (err) {
            alert(err.message || 'Failed to add to cart');
        }
    };

    const removeFromCart = async (itemId) => {
        try {
            await cartAPI.removeFromCart(itemId);
            await fetchCart();
        } catch (err) {
            console.error('Remove from cart failed:', err);
        }
    };

    const placeOrder = async () => {
        try {
            await orderAPI.createOrdersFromCart();
            setOrderSuccess(true);
            setCart([]);
            setCartOpen(false);
            await fetchOrders();
            setTimeout(() => setOrderSuccess(false), 4000);
        } catch (err) {
            alert(err.message || 'Failed to place order');
        }
    };

    const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const filteredProducts = products
        .filter(p => {
            if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
            if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
            return true;
        });

    const categories = ['all', ...new Set(products.map(p => p.category).filter(Boolean))];

    const formatCurrency = (amount) => `₹${Number(amount).toLocaleString('en-IN')}`;

    return (
        <div className="dashboard-page">
            <Navbar />
            <div className="dashboard-layout">
                <Sidebar
                    items={sidebarItems}
                    title={t('buyerDashboard')}
                    subtitle={user?.name || t('marketplace')}
                    avatar="🛒"
                />
                <main className="dashboard-main">
                    <div className="dashboard-content">
                        <div className="welcome-section">
                            <div>
                                <h1 className="welcome-title">
                                    {t('welcomeBack')}, {user?.name || t('buyer')}! 👋
                                </h1>
                                <p className="welcome-subtitle">{t('browseProducts')}</p>
                            </div>
                        </div>

                        {orderSuccess && (
                            <Card variant="elevated" className="order-success animate-fade-in-up">
                                <div className="order-success-icon">🎉</div>
                                <h3>{t('orderPlaced')}</h3>
                                <p>{t('orderConfirmation')}</p>
                            </Card>
                        )}

                        {/* Tabs */}
                        <div className="consumer-tabs">
                            <button
                                className={`consumer-tab ${activeTab === 'marketplace' ? 'active' : ''}`}
                                onClick={() => setActiveTab('marketplace')}
                            >
                                🛍️ {t('marketplace')}
                            </button>
                            <button
                                className={`consumer-tab ${activeTab === 'orders' ? 'active' : ''}`}
                                onClick={() => setActiveTab('orders')}
                            >
                                📋 {t('myOrders')} {orders.length > 0 && `(${orders.length})`}
                            </button>
                        </div>

                        {activeTab === 'marketplace' && (
                            <>
                                {/* Search & Filter */}
                                <div className="consumer-search-bar">
                                    <input
                                        type="text"
                                        placeholder={`🔍 ${t('searchProducts')}...`}
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                    />
                                    <select
                                        value={categoryFilter}
                                        onChange={(e) => setCategoryFilter(e.target.value)}
                                    >
                                        {categories.map(cat => (
                                            <option key={cat} value={cat}>
                                                {cat === 'all' ? t('allCategories') : cat.charAt(0).toUpperCase() + cat.slice(1)}
                                            </option>
                                        ))}
                                    </select>
                                    <select value={sortBy} onChange={(e) => { setSortBy(e.target.value); fetchProducts(); }}>
                                        <option value="newest">{t('newest')}</option>
                                        <option value="price_asc">{t('priceLowHigh')}</option>
                                        <option value="price_desc">{t('priceHighLow')}</option>
                                    </select>
                                </div>

                                {/* Product Grid */}
                                {loading ? (
                                    <div className="loading-placeholder" style={{ textAlign: 'center', padding: '3rem' }}>
                                        {t('loading')}
                                    </div>
                                ) : filteredProducts.length === 0 ? (
                                    <Card variant="elevated">
                                        <div style={{ textAlign: 'center', padding: '3rem' }}>
                                            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔍</div>
                                            <h3>{t('noProductsFound')}</h3>
                                            <p style={{ color: 'var(--gray-500)' }}>{t('tryDifferentSearch')}</p>
                                        </div>
                                    </Card>
                                ) : (
                                    <div className="marketplace-grid">
                                        {filteredProducts.map(product => (
                                            <Card key={product.id} variant="elevated" className="marketplace-card">
                                                <div className="marketplace-card-header">
                                                    <span className="marketplace-emoji">{product.emoji || '🌿'}</span>
                                                    <div className="marketplace-badges">
                                                        {product.is_organic && <span className="badge organic">🌱 {t('organic')}</span>}
                                                        <span className="badge category-badge">{product.category}</span>
                                                    </div>
                                                </div>
                                                <h3 className="marketplace-name">{product.name}</h3>
                                                <p className="marketplace-farmer">
                                                    👨‍🌾 {product.farmer_name || 'Farmer'} • 📍 {product.region || 'India'}
                                                </p>
                                                <div className="marketplace-meta">
                                                    <div className="marketplace-price">
                                                        {formatCurrency(product.price)}<span>/{product.unit}</span>
                                                    </div>
                                                    <span className="marketplace-stock">
                                                        {product.quantity} {product.unit} {t('available')}
                                                    </span>
                                                </div>
                                                {product.description && (
                                                    <p className="marketplace-desc">{product.description}</p>
                                                )}
                                                <div className="add-to-cart-row">
                                                    <input
                                                        type="number"
                                                        className="qty-input"
                                                        value={quantities[product.id] || 1}
                                                        min="1"
                                                        max={product.quantity}
                                                        onChange={(e) => setQuantities({
                                                            ...quantities,
                                                            [product.id]: parseInt(e.target.value) || 1
                                                        })}
                                                    />
                                                    <Button
                                                        variant="primary"
                                                        size="sm"
                                                        icon="🛒"
                                                        onClick={() => addToCart(product.id)}
                                                        style={{ flex: 1 }}
                                                    >
                                                        {t('addToCart')}
                                                    </Button>
                                                </div>
                                            </Card>
                                        ))}
                                    </div>
                                )}
                            </>
                        )}

                        {activeTab === 'orders' && (
                            <div className="orders-list">
                                {orders.length === 0 ? (
                                    <Card variant="elevated">
                                        <div style={{ textAlign: 'center', padding: '3rem' }}>
                                            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📦</div>
                                            <h3>{t('noOrders')}</h3>
                                            <p style={{ color: 'var(--gray-500)' }}>{t('startShopping')}</p>
                                        </div>
                                    </Card>
                                ) : (
                                    orders.map(order => (
                                        <Card key={order.id} variant="elevated" className="order-card">
                                            <div className="order-header">
                                                <span className="order-id">#{order.id}</span>
                                                <span className={`order-status ${order.status}`}>
                                                    {order.status}
                                                </span>
                                            </div>
                                            <div className="order-items">
                                                {order.product_name || 'Product'} × {order.quantity}
                                            </div>
                                            <div className="order-total">
                                                {formatCurrency(order.total_price || 0)}
                                            </div>
                                        </Card>
                                    ))
                                )}
                            </div>
                        )}
                    </div>
                </main>
            </div>

            {/* Cart FAB */}
            <button className="cart-fab" onClick={() => setCartOpen(true)}>
                🛒
                {cart.length > 0 && <span className="cart-badge">{cart.length}</span>}
            </button>

            {/* Cart Panel */}
            {cartOpen && (
                <>
                    <div className="cart-overlay" onClick={() => setCartOpen(false)} />
                    <div className="cart-panel">
                        <div className="cart-header">
                            <h2>🛒 {t('cart')} ({cart.length})</h2>
                            <button className="cart-close" onClick={() => setCartOpen(false)}>✕</button>
                        </div>
                        <div className="cart-items">
                            {cart.length === 0 ? (
                                <div className="cart-empty">
                                    <div className="cart-empty-icon">🛒</div>
                                    <p>{t('cartEmpty')}</p>
                                </div>
                            ) : (
                                cart.map(item => (
                                    <div key={item.id} className="cart-item">
                                        <span className="cart-item-emoji">{item.emoji || '🌿'}</span>
                                        <div className="cart-item-info">
                                            <h4>{item.product_name || item.name}</h4>
                                            <p>{item.quantity} × {formatCurrency(item.price)}</p>
                                        </div>
                                        <div className="cart-item-actions">
                                            <span className="cart-item-price">
                                                {formatCurrency(item.price * item.quantity)}
                                            </span>
                                            <button
                                                className="cart-item-remove"
                                                onClick={() => removeFromCart(item.id)}
                                            >
                                                ✕ {t('remove')}
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                        {cart.length > 0 && (
                            <div className="cart-footer">
                                <div className="cart-total">
                                    <span>{t('total')}</span>
                                    <span className="cart-total-amount">{formatCurrency(cartTotal)}</span>
                                </div>
                                <Button variant="primary" size="lg" fullWidth icon="✨" onClick={placeOrder}>
                                    {t('placeOrder')}
                                </Button>
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
