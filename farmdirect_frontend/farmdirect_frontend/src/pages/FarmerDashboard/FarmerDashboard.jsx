import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import Navbar from '../../components/Navbar/Navbar';
import Sidebar from '../../components/Sidebar/Sidebar';
import Card from '../../components/Card/Card';
import Button from '../../components/Button/Button';
import { productAPI, orderAPI } from '../../services/api';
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

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        setLoading(true);
        setError(null);
        try {
            // Fetch products and orders in parallel
            const [productsRes, ordersRes] = await Promise.allSettled([
                productAPI.getMyProducts(),
                orderAPI.listOrders(),
            ]);

            // Products
            const products = productsRes.status === 'fulfilled'
                ? (productsRes.value.data?.data?.products || [])
                : [];
            setRecentProducts(products.slice(0, 4));

            // Orders
            const orders = ordersRes.status === 'fulfilled'
                ? (ordersRes.value.data?.data?.orders || [])
                : [];
            setRecentOrders(orders.slice(0, 5));

            // Calculate stats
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

    const formatCurrency = (amount) => {
        return `₹${Number(amount).toLocaleString('en-IN')}`;
    };

    const getStatusClass = (status) => {
        switch (status) {
            case 'delivered': return 'status-success';
            case 'in_transit': return 'status-info';
            case 'confirmed': return 'status-warning';
            case 'pending_payment': return 'status-warning';
            case 'cancelled': return 'status-failed';
            default: return 'status-pending';
        }
    };

    const formatStatus = (status) => {
        return status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    };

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
                        <div className="welcome-section">
                            <div>
                                <h1 className="welcome-title">{t('welcomeBack')}, {user?.name || 'Farmer'} 👋</h1>
                                <p className="welcome-subtitle">{t('overviewFarmBusiness')}</p>
                            </div>
                            <Link to="/farmer/products">
                                <Button variant="primary" icon="➕">{t('addProduct')}</Button>
                            </Link>
                        </div>

                        {error && (
                            <div className="error-banner" style={{ padding: '1rem', background: 'var(--red-50, #fef2f2)', borderRadius: '8px', color: 'var(--red-600, #dc2626)', marginBottom: '1rem' }}>
                                ⚠️ {error}
                                <Button variant="outline" size="sm" onClick={fetchDashboardData} style={{ marginLeft: '1rem' }}>
                                    {t('retry')}
                                </Button>
                            </div>
                        )}

                        {/* Stats Grid */}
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
                            </div>
                        </Card>
                    </div>
                </main>
            </div>
        </div>
    );
}
