import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import Navbar from '../../components/Navbar/Navbar';
import Sidebar from '../../components/Sidebar/Sidebar';
import Card from '../../components/Card/Card';
import Button from '../../components/Button/Button';
import { productAPI, orderAPI, aiAPI } from '../../services/api';
import './FarmerDashboard.css';

export default function FarmerDashboard() {
    const { user } = useAuth();
    const { t } = useLanguage();
    const [stats, setStats] = useState({
        totalSales: 0,
        activeListings: 0,
        pendingOrders: 0,
        rating: 0,
    });
    const [recentProducts, setRecentProducts] = useState([]);
    const [recentOrders, setRecentOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [weather, setWeather] = useState(null);
    const [weatherLoading, setWeatherLoading] = useState(true);
    const [liveTime, setLiveTime] = useState(new Date());
    const [mandiPrices, setMandiPrices] = useState([]);
    const [mandiLoading, setMandiLoading] = useState(true);
    const tickerRef = useRef(null);

    const sidebarItems = [
        { path: '/farmer/dashboard', label: t('overview'), icon: '🏠', exact: true },
        { path: '/farmer/products', label: t('myProducts'), icon: '📦' },
        { path: '/farmer/market-insights', label: t('marketInsights'), icon: '📊' },
        { path: '/farmer/logistics', label: t('logistics'), icon: '🚛' },
        { path: '/farmer/tutorials', label: t('tutorials'), icon: '📚' },
        { path: '/farmer/schemes', label: t('govtSchemes'), icon: '🏛️' },
        { path: '/farmer/export-guidance', label: t('exportGuidance'), icon: '🌍' },
        { path: '/farmer/payments', label: t('payments'), icon: '💳' },
    ];

    // Live clock
    useEffect(() => {
        const timer = setInterval(() => setLiveTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        fetchDashboardData();
        fetchWeather();
        fetchMandiPrices();

        // Auto-refresh weather every 5 minutes
        const weatherInterval = setInterval(fetchWeather, 300000);
        return () => clearInterval(weatherInterval);
    }, []);

    const fetchDashboardData = async () => {
        setLoading(true);
        setError(null);
        try {
            const [productsRes, ordersRes] = await Promise.allSettled([
                productAPI.getMyProducts(),
                orderAPI.listOrders(),
            ]);

            const products = productsRes.status === 'fulfilled'
                ? (productsRes.value.data?.data?.products || [])
                : [];
            setRecentProducts(products.slice(0, 4));

            const orders = ordersRes.status === 'fulfilled'
                ? (ordersRes.value.data?.data?.orders || [])
                : [];
            setRecentOrders(orders.slice(0, 5));

            const activeListings = products.filter(p => p.is_active).length;
            const pendingOrders = orders.filter(o =>
                ['created', 'pending_payment', 'confirmed'].includes(o.status)
            ).length;
            const totalSales = orders
                .filter(o => o.status === 'delivered')
                .reduce((sum, o) => sum + (o.total_price || 0), 0);

            setStats({
                totalSales,
                activeListings,
                pendingOrders,
                rating: user?.rating || 4.5,
            });
        } catch (err) {
            console.error('Failed to fetch dashboard data:', err);
            setError('Failed to load dashboard data. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const fetchWeather = async () => {
        setWeatherLoading(true);
        try {
            const locParams = {};
            if (navigator.geolocation) {
                const pos = await new Promise((resolve, reject) =>
                    navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 })
                ).catch(() => null);
                if (pos) {
                    locParams.lat = pos.coords.latitude;
                    locParams.lng = pos.coords.longitude;
                }
            }
            if (!locParams.lat) locParams.region = 'Maharashtra';

            const res = await aiAPI.getWeather(locParams);
            setWeather(res.data?.data || null);
        } catch {
            setWeather(null);
        } finally {
            setWeatherLoading(false);
        }
    };

    const fetchMandiPrices = async () => {
        setMandiLoading(true);
        try {
            const crops = ['tomato', 'onion', 'potato', 'wheat', 'rice'];
            const results = await Promise.allSettled(
                crops.map(crop => aiAPI.getPriceSuggestion({ crop, quantity: 100 }))
            );
            const prices = results.map((res, i) => {
                if (res.status === 'fulfilled') {
                    const d = res.value.data?.data;
                    return {
                        crop: crops[i],
                        price: d?.suggested_price,
                        source: d?.source,
                        region: d?.region,
                        confidence: d?.confidence,
                    };
                }
                return { crop: crops[i], price: null, source: 'unavailable' };
            }).filter(p => p.price);
            setMandiPrices(prices);
        } catch {
            setMandiPrices([]);
        } finally {
            setMandiLoading(false);
        }
    };

    const formatCurrency = (amount) => `₹${Number(amount).toLocaleString('en-IN')}`;

    const getStatusClass = (status) => {
        switch (status) {
            case 'delivered': return 'status-success';
            case 'in_transit': return 'status-info';
            case 'confirmed': case 'pending_payment': return 'status-warning';
            case 'cancelled': return 'status-failed';
            default: return 'status-pending';
        }
    };

    const formatStatus = (status) => status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

    const getWeatherIcon = (condition) => {
        if (condition === 'sunny') return '☀️';
        if (condition === 'rainy') return '🌧️';
        if (condition === 'cloudy') return '☁️';
        return '🌤️';
    };

    const getGreeting = () => {
        const hour = liveTime.getHours();
        if (hour < 6) return '🌙 Good Night';
        if (hour < 12) return '🌅 Good Morning';
        if (hour < 17) return '☀️ Good Afternoon';
        return '🌆 Good Evening';
    };

    const farmingTips = [
        { tip: 'Check soil moisture levels before irrigation to avoid overwatering.', icon: '💧' },
        { tip: 'Apply neem-based pest control during evening hours for best results.', icon: '🌿' },
        { tip: 'Harvest leafy vegetables early morning for better shelf life.', icon: '🥬' },
        { tip: 'Consider drip irrigation — saves 40-60% water vs flood irrigation.', icon: '🚰' },
        { tip: 'Test your soil pH every season. Most crops prefer pH 6.0-7.0.', icon: '🧪' },
        { tip: 'Mulching reduces weeds and retains soil moisture in summer.', icon: '🌾' },
    ];
    const todayTip = farmingTips[liveTime.getDate() % farmingTips.length];

    return (
        <div className="dashboard-page">
            <Navbar />
            <div className="dashboard-layout">
                <Sidebar
                    items={sidebarItems}
                    title={t('farmerDashboard')}
                    subtitle={t('manageFarmBusiness')}
                    avatar="👨‍🌾"
                />
                <main className="dashboard-main">
                    <div className="dashboard-content">
                        {/* Welcome Section with Live Clock */}
                        <div className="welcome-section">
                            <div>
                                <h1 className="welcome-title">{getGreeting()}, {user?.name || 'Farmer'} 👋</h1>
                                <p className="welcome-subtitle">{t('overviewFarmBusiness')}</p>
                            </div>
                            <div className="welcome-right">
                                <div className="live-clock">
                                    <span className="clock-dot"></span>
                                    <span className="clock-time">
                                        {liveTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                    </span>
                                    <span className="clock-date">
                                        {liveTime.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                                    </span>
                                </div>
                                <Link to="/farmer/products">
                                    <Button variant="primary" icon="➕">{t('addProduct')}</Button>
                                </Link>
                            </div>
                        </div>

                        {error && (
                            <div className="error-banner" style={{ padding: '1rem', background: 'var(--red-50, #fef2f2)', borderRadius: '8px', color: 'var(--red-600, #dc2626)', marginBottom: '0' }}>
                                ⚠️ {error}
                                <Button variant="outline" size="sm" onClick={fetchDashboardData} style={{ marginLeft: '1rem' }}>
                                    {t('retry')}
                                </Button>
                            </div>
                        )}

                        {/* Live Mandi Price Ticker */}
                        {mandiPrices.length > 0 && (
                            <div className="mandi-ticker" ref={tickerRef}>
                                <span className="ticker-tag">
                                    <span className="ticker-dot"></span>LIVE Mandi Rates
                                </span>
                                <div className="ticker-scroll">
                                    <div className="ticker-track">
                                        {[...mandiPrices, ...mandiPrices].map((p, i) => (
                                            <span className="ticker-price-item" key={i}>
                                                <strong>{p.crop.charAt(0).toUpperCase() + p.crop.slice(1)}</strong>
                                                <span className="t-price">₹{p.price}/kg</span>
                                                {p.source === 'live_mandi_data' && <span className="t-live">●</span>}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Stats Grid + Weather */}
                        <div className="dashboard-top-row">
                            {/* Stats */}
                            <div className="stats-grid">
                                <Card variant="green">
                                    <div className="stat-content">
                                        <span className="stat-icon">💰</span>
                                        <div>
                                            <p className="stat-label">{t('totalSales')}</p>
                                            <p className="stat-value">{loading ? '...' : formatCurrency(stats.totalSales)}</p>
                                        </div>
                                    </div>
                                </Card>
                                <Card variant="elevated">
                                    <div className="stat-content">
                                        <span className="stat-icon">📦</span>
                                        <div>
                                            <p className="stat-label">{t('activeListings')}</p>
                                            <p className="stat-value">{loading ? '...' : stats.activeListings}</p>
                                        </div>
                                    </div>
                                </Card>
                                <Card variant="elevated">
                                    <div className="stat-content">
                                        <span className="stat-icon">📋</span>
                                        <div>
                                            <p className="stat-label">{t('pendingOrders')}</p>
                                            <p className="stat-value">{loading ? '...' : stats.pendingOrders}</p>
                                        </div>
                                    </div>
                                </Card>
                                <Card variant="elevated">
                                    <div className="stat-content">
                                        <span className="stat-icon">⭐</span>
                                        <div>
                                            <p className="stat-label">{t('rating')}</p>
                                            <p className="stat-value">{loading ? '...' : stats.rating}</p>
                                        </div>
                                    </div>
                                </Card>
                            </div>

                            {/* Weather Widget */}
                            <div className="weather-widget">
                                {weatherLoading ? (
                                    <div className="weather-loading">
                                        <div className="weather-shimmer"></div>
                                        <span>Fetching weather...</span>
                                    </div>
                                ) : weather ? (
                                    <>
                                        <div className="ww-header">
                                            <span className="ww-icon">{getWeatherIcon(weather.condition)}</span>
                                            <div>
                                                <span className="ww-temp">{weather.temperature || weather.temp}°C</span>
                                                <span className="ww-condition">{weather.description || weather.condition}</span>
                                            </div>
                                        </div>
                                        <div className="ww-region">{weather.region || 'Your Location'}</div>
                                        <div className="ww-details">
                                            <div className="ww-det">
                                                <span>💧</span>
                                                <span>{weather.humidity}%</span>
                                            </div>
                                            <div className="ww-det">
                                                <span>💨</span>
                                                <span>{weather.wind_speed} km/h</span>
                                            </div>
                                            {weather.rainfall > 0 && (
                                                <div className="ww-det">
                                                    <span>🌧️</span>
                                                    <span>{weather.rainfall} mm</span>
                                                </div>
                                            )}
                                        </div>
                                        {weather.advisory && (
                                            <div className="ww-advisory">
                                                🌱 {weather.advisory}
                                            </div>
                                        )}
                                        <div className="ww-source">
                                            {weather.source === 'openweathermap' ? '🟢 Live weather data' : '📊 Estimated'}
                                        </div>
                                    </>
                                ) : (
                                    <div className="weather-loading">
                                        <span>Weather unavailable</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Farming Tip of the Day */}
                        <div className="tip-banner">
                            <span className="tip-icon">{todayTip.icon}</span>
                            <div>
                                <span className="tip-label">💡 Tip of the Day</span>
                                <p className="tip-text">{todayTip.tip}</p>
                            </div>
                        </div>

                        <div className="dashboard-grid-2">
                            {/* Recent Products */}
                            <Card title={t('recentListings')} icon="📦" variant="elevated">
                                {loading ? (
                                    <div className="loading-placeholder">{t('loadingProducts')}</div>
                                ) : recentProducts.length === 0 ? (
                                    <div className="empty-state">
                                        <p>{t('noProductsListed')}</p>
                                        <Link to="/farmer/products">
                                            <Button variant="primary" size="sm" icon="➕">{t('addFirstProduct')}</Button>
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="recent-list">
                                        {recentProducts.map(product => (
                                            <div className="recent-item" key={product.id}>
                                                <div className="recent-item-info">
                                                    <span className="item-emoji">{product.emoji || '🌿'}</span>
                                                    <div>
                                                        <strong>{product.name}</strong>
                                                        <span className="item-meta">{product.quantity} {product.unit} · {formatCurrency(product.price)}/{product.unit}</span>
                                                    </div>
                                                </div>
                                                <span className={`status-badge ${product.is_active ? 'status-success' : 'status-pending'}`}>
                                                    {product.is_active ? t('active') : t('inactive')}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                <Link to="/farmer/products" className="card-footer-link">{t('viewAllProducts')}</Link>
                            </Card>

                            {/* Recent Orders */}
                            <Card title={t('recentOrders')} icon="📋" variant="elevated">
                                {loading ? (
                                    <div className="loading-placeholder">{t('loadingOrders')}</div>
                                ) : recentOrders.length === 0 ? (
                                    <div className="empty-state">
                                        <p>{t('noOrdersYet')}</p>
                                    </div>
                                ) : (
                                    <div className="recent-list">
                                        {recentOrders.map(order => (
                                            <div className="recent-item" key={order.id}>
                                                <div className="recent-item-info">
                                                    <div>
                                                        <strong>Order #{order.id}</strong>
                                                        <span className="item-meta">
                                                            {formatCurrency(order.total_price)} · {order.quantity} units
                                                        </span>
                                                    </div>
                                                </div>
                                                <span className={`status-badge ${getStatusClass(order.status)}`}>
                                                    {formatStatus(order.status)}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </Card>
                        </div>

                        {/* Quick Access */}
                        <Card title={t('quickActions')} icon="⚡" variant="elevated">
                            <div className="quick-actions">
                                <Link to="/farmer/products"><Button variant="outline" icon="📦">{t('manageProducts')}</Button></Link>
                                <Link to="/farmer/market-insights"><Button variant="outline" icon="📊">{t('marketInsights')}</Button></Link>
                                <Link to="/farmer/logistics"><Button variant="outline" icon="🚛">{t('logistics')}</Button></Link>
                                <Link to="/farmer/payments"><Button variant="outline" icon="💳">{t('payments')}</Button></Link>
                                <Link to="/farmer/schemes"><Button variant="outline" icon="🏛️">{t('govtSchemes')}</Button></Link>
                                <Link to="/farmer/export-guidance"><Button variant="outline" icon="🌍">{t('exportGuidance')}</Button></Link>
                            </div>
                        </Card>
                    </div>
                </main>
            </div>
        </div>
    );
}
