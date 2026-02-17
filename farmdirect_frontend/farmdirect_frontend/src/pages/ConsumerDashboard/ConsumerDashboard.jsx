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
    const [addingToCart, setAddingToCart] = useState({});
    const [placingOrder, setPlacingOrder] = useState(false);
    const [liveTime, setLiveTime] = useState(new Date());

    const sidebarItems = [
        { path: '/buyer/dashboard', label: t('marketplace'), icon: '🛒', exact: true },
        { path: '/buyer/dashboard', label: t('myOrders'), icon: '📋' },
    ];

    // Live clock
    useEffect(() => {
        const timer = setInterval(() => setLiveTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        fetchProducts();
        fetchCart();
        fetchOrders();
    }, []);

    // Refetch products when sort changes
    useEffect(() => {
        fetchProducts();
    }, [sortBy]);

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
        setAddingToCart(prev => ({ ...prev, [productId]: true }));
        try {
            await cartAPI.addToCart(productId, qty);
            await fetchCart();
            setQuantities(prev => ({ ...prev, [productId]: 1 }));
        } catch (err) {
            const msg = err?.response?.data?.message || err.message || 'Failed to add to cart';
            alert(msg);
        } finally {
            setAddingToCart(prev => ({ ...prev, [productId]: false }));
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
        setPlacingOrder(true);
        try {
            await orderAPI.createOrdersFromCart();
            setOrderSuccess(true);
            setCart([]);
            setCartOpen(false);
            await fetchOrders();
            setTimeout(() => setOrderSuccess(false), 4000);
        } catch (err) {
            const msg = err?.response?.data?.message || err.message || 'Failed to place order';
            alert(msg);
        } finally {
            setPlacingOrder(false);
        }
    };

    // Safe price extraction from cart item
    const getItemPrice = (item) => {
        return Number(item.price) || Number(item.product?.price) || 0;
    };

    const getItemName = (item) => {
        return item.product_name || item.name || item.product?.name || 'Product';
    };

    const getItemEmoji = (item) => {
        return item.emoji || item.product?.emoji || '🌿';
    };

    const cartTotal = cart.reduce((sum, item) => sum + (getItemPrice(item) * (item.quantity || 1)), 0);

    const filteredProducts = products
        .filter(p => {
            if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
            if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
            return true;
        });

    const categories = ['all', ...new Set(products.map(p => p.category).filter(Boolean))];

    const formatCurrency = (amount) => {
        const num = Number(amount);
        if (isNaN(num)) return '₹0';
        return `₹${num.toLocaleString('en-IN')}`;
    };

    const getGreeting = () => {
        const hour = liveTime.getHours();
        if (hour < 12) return '🌅 Good Morning';
        if (hour < 17) return '☀️ Good Afternoon';
        return '🌆 Good Evening';
    };

    const formatStatus = (status) => {
        const labels = {
            created: '🆕 Created',
            pending_payment: '⏳ Pending Payment',
            confirmed: '✅ Confirmed',
            in_transit: '🚛 In Transit',
            delivered: '📦 Delivered',
            cancelled: '❌ Cancelled',
        };
        return labels[status] || status?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    };

    const getStatusClass = (status) => {
        switch (status) {
            case 'delivered': return 'delivered';
            case 'in_transit': return 'shipped';
            case 'confirmed': return 'confirmed';
            case 'pending_payment': case 'created': return 'pending';
            case 'cancelled': return 'cancelled';
            default: return 'pending';
        }
    };

    const timeAgo = (dateStr) => {
        if (!dateStr) return '';
        const diff = liveTime - new Date(dateStr);
        const mins = Math.floor(diff / 60000);
        if (mins < 1) return 'just now';
        if (mins < 60) return `${mins}m ago`;
        const hrs = Math.floor(mins / 60);
        if (hrs < 24) return `${hrs}h ago`;
        const days = Math.floor(hrs / 24);
        return `${days}d ago`;
    };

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
                        {/* Welcome */}
                        <div className="welcome-section">
                            <div>
                                <h1 className="welcome-title">
                                    {getGreeting()}, {user?.name || t('buyer')}! 👋
                                </h1>
                                <p className="welcome-subtitle">{t('browseProducts')}</p>
                            </div>
                            <div className="welcome-right">
                                <div className="live-clock">
                                    <span className="clock-dot"></span>
                                    <span className="clock-time">
                                        {liveTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Order success banner */}
                        {orderSuccess && (
                            <div className="order-success-banner animate-fade-in-up">
                                <span className="order-success-icon">🎉</span>
                                <div>
                                    <h3>{t('orderPlaced') || 'Order Placed Successfully!'}</h3>
                                    <p>{t('orderConfirmation') || 'Your order has been sent to the farmer. You will receive updates soon.'}</p>
                                </div>
                            </div>
                        )}

                        {/* Stats row */}
                        <div className="buyer-stats-row">
                            <div className="buyer-stat">
                                <span className="buyer-stat-icon">📦</span>
                                <div>
                                    <span className="buyer-stat-value">{orders.length}</span>
                                    <span className="buyer-stat-label">{t('myOrders') || 'Orders'}</span>
                                </div>
                            </div>
                            <div className="buyer-stat">
                                <span className="buyer-stat-icon">🛒</span>
                                <div>
                                    <span className="buyer-stat-value">{cart.length}</span>
                                    <span className="buyer-stat-label">In Cart</span>
                                </div>
                            </div>
                            <div className="buyer-stat">
                                <span className="buyer-stat-icon">🌾</span>
                                <div>
                                    <span className="buyer-stat-value">{products.length}</span>
                                    <span className="buyer-stat-label">Products Available</span>
                                </div>
                            </div>
                            <div className="buyer-stat">
                                <span className="buyer-stat-icon">💰</span>
                                <div>
                                    <span className="buyer-stat-value">{formatCurrency(cartTotal)}</span>
                                    <span className="buyer-stat-label">Cart Value</span>
                                </div>
                            </div>
                        </div>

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
                                onClick={() => { setActiveTab('orders'); fetchOrders(); }}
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
                                        placeholder={`🔍 ${t('searchProducts') || 'Search fresh produce'}...`}
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                    />
                                    <select
                                        value={categoryFilter}
                                        onChange={(e) => setCategoryFilter(e.target.value)}
                                    >
                                        {categories.map(cat => (
                                            <option key={cat} value={cat}>
                                                {cat === 'all' ? (t('allCategories') || 'All Categories') : cat.charAt(0).toUpperCase() + cat.slice(1)}
                                            </option>
                                        ))}
                                    </select>
                                    <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                                        <option value="newest">{t('newest') || 'Newest First'}</option>
                                        <option value="price_asc">{t('priceLowHigh') || 'Price: Low → High'}</option>
                                        <option value="price_desc">{t('priceHighLow') || 'Price: High → Low'}</option>
                                    </select>
                                </div>

                                {/* Product Grid */}
                                {loading ? (
                                    <div className="marketplace-grid">
                                        {[1, 2, 3, 4, 5, 6].map(i => (
                                            <div key={i} className="product-skeleton">
                                                <div className="skel-emoji"></div>
                                                <div className="skel-line w60"></div>
                                                <div className="skel-line w80"></div>
                                                <div className="skel-line w40"></div>
                                            </div>
                                        ))}
                                    </div>
                                ) : filteredProducts.length === 0 ? (
                                    <Card variant="elevated">
                                        <div style={{ textAlign: 'center', padding: '3rem' }}>
                                            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔍</div>
                                            <h3>{t('noProductsFound') || 'No Products Found'}</h3>
                                            <p style={{ color: 'var(--gray-500)' }}>{t('tryDifferentSearch') || 'Try a different search or filter'}</p>
                                        </div>
                                    </Card>
                                ) : (
                                    <div className="marketplace-grid">
                                        {filteredProducts.map(product => (
                                            <Card key={product.id} variant="elevated" className="marketplace-card">
                                                <div className="marketplace-card-header">
                                                    <span className="marketplace-emoji">{product.emoji || '🌿'}</span>
                                                    <div className="marketplace-badges">
                                                        {product.is_organic && <span className="badge organic">🌱 {t('organic') || 'Organic'}</span>}
                                                        {product.category && <span className="badge category-badge">{product.category}</span>}
                                                    </div>
                                                </div>
                                                <h3 className="marketplace-name">{product.name}</h3>
                                                <p className="marketplace-farmer">
                                                    👨‍🌾 {product.farmer?.name || product.farmer_name || 'Farmer'} • 📍 {product.farmer?.region || product.region || 'India'}
                                                </p>
                                                <div className="marketplace-meta">
                                                    <div className="marketplace-price">
                                                        {formatCurrency(product.price)}<span>/{product.unit}</span>
                                                    </div>
                                                    <span className="marketplace-stock">
                                                        {product.quantity} {product.unit} {t('available') || 'available'}
                                                    </span>
                                                </div>
                                                {product.description && (
                                                    <p className="marketplace-desc">{product.description}</p>
                                                )}
                                                {product.created_at && (
                                                    <p className="marketplace-time">Listed {timeAgo(product.created_at)}</p>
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
                                                        disabled={addingToCart[product.id]}
                                                        style={{ flex: 1 }}
                                                    >
                                                        {addingToCart[product.id] ? 'Adding...' : (t('addToCart') || 'Add to Cart')}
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
                                            <h3>{t('noOrders') || 'No Orders Yet'}</h3>
                                            <p style={{ color: 'var(--gray-500)' }}>{t('startShopping') || 'Start shopping from the marketplace!'}</p>
                                            <Button variant="primary" style={{ marginTop: '1rem' }} onClick={() => setActiveTab('marketplace')} icon="🛍️">
                                                Browse Marketplace
                                            </Button>
                                        </div>
                                    </Card>
                                ) : (
                                    orders.map(order => (
                                        <Card key={order.id} variant="elevated" className="order-card">
                                            <div className="order-header">
                                                <div>
                                                    <span className="order-id">Order #{order.id}</span>
                                                    {order.created_at && (
                                                        <span className="order-time">{timeAgo(order.created_at)}</span>
                                                    )}
                                                </div>
                                                <span className={`order-status ${getStatusClass(order.status)}`}>
                                                    {formatStatus(order.status)}
                                                </span>
                                            </div>
                                            <div className="order-details">
                                                <div className="order-items">
                                                    <span className="order-product-emoji">{order.product?.emoji || '🌿'}</span>
                                                    <span>{order.product_name || order.product?.name || 'Product'}</span>
                                                    <span className="order-qty">× {order.quantity} {order.unit || ''}</span>
                                                </div>
                                                <div className="order-total">
                                                    {formatCurrency(order.total_price || (order.unit_price * order.quantity) || 0)}
                                                </div>
                                            </div>
                                            {order.delivery_address && (
                                                <p className="order-address">📍 {order.delivery_address}</p>
                                            )}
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
                            <h2>🛒 {t('cart') || 'Cart'} ({cart.length})</h2>
                            <button className="cart-close" onClick={() => setCartOpen(false)}>✕</button>
                        </div>
                        <div className="cart-items">
                            {cart.length === 0 ? (
                                <div className="cart-empty">
                                    <div className="cart-empty-icon">🛒</div>
                                    <p>{t('cartEmpty') || 'Your cart is empty'}</p>
                                    <p style={{ fontSize: '.78rem', color: 'var(--gray-400)', marginTop: '.5rem' }}>
                                        Browse the marketplace to add products
                                    </p>
                                </div>
                            ) : (
                                cart.map(item => (
                                    <div key={item.id} className="cart-item">
                                        <span className="cart-item-emoji">{getItemEmoji(item)}</span>
                                        <div className="cart-item-info">
                                            <h4>{getItemName(item)}</h4>
                                            <p>{item.quantity} × {formatCurrency(getItemPrice(item))}</p>
                                        </div>
                                        <div className="cart-item-actions">
                                            <span className="cart-item-price">
                                                {formatCurrency(getItemPrice(item) * (item.quantity || 1))}
                                            </span>
                                            <button
                                                className="cart-item-remove"
                                                onClick={() => removeFromCart(item.id)}
                                            >
                                                ✕ {t('remove') || 'Remove'}
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                        {cart.length > 0 && (
                            <div className="cart-footer">
                                <div className="cart-total">
                                    <span>{t('total') || 'Total'}</span>
                                    <span className="cart-total-amount">{formatCurrency(cartTotal)}</span>
                                </div>
                                <Button
                                    variant="primary"
                                    size="lg"
                                    fullWidth
                                    icon="✨"
                                    onClick={placeOrder}
                                    disabled={placingOrder}
                                >
                                    {placingOrder ? 'Placing Order...' : (t('placeOrder') || 'Place Order')}
                                </Button>
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
