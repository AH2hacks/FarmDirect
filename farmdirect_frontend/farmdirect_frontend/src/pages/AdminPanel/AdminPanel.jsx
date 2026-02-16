import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar/Navbar';
import Card from '../../components/Card/Card';
import Button from '../../components/Button/Button';
import { useLanguage } from '../../context/LanguageContext';
import { adminAPI } from '../../services/api';
import './AdminPanel.css';

export default function AdminPanel() {
    const { t } = useLanguage();
    const [activeSection, setActiveSection] = useState('dashboard');
    const [dashboard, setDashboard] = useState(null);
    const [users, setUsers] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [systemHealth, setSystemHealth] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const adminNavItems = [
        { key: 'dashboard', label: t('dashboard'), icon: '📊' },
        { key: 'farmers', label: t('farmers'), icon: '👨‍🌾' },
        { key: 'buyers', label: t('buyers'), icon: '🛒' },
        { key: 'transactions', label: t('transactions'), icon: '💳' },
        { key: 'system', label: t('systemHealth'), icon: '🔧' },
    ];

    useEffect(() => {
        fetchSectionData(activeSection);
    }, [activeSection]);

    const fetchSectionData = async (section) => {
        setLoading(true);
        setError(null);
        try {
            switch (section) {
                case 'dashboard': {
                    const res = await adminAPI.getDashboard();
                    setDashboard(res.data?.data || null);
                    break;
                }
                case 'farmers': {
                    const res = await adminAPI.getUsers({ role: 'farmer' });
                    setUsers(res.data?.data?.users || []);
                    break;
                }
                case 'buyers': {
                    const res = await adminAPI.getUsers({ role: 'consumer' });
                    setUsers(res.data?.data?.users || []);
                    break;
                }
                case 'transactions': {
                    const res = await adminAPI.getTransactions();
                    setTransactions(res.data?.data?.transactions || []);
                    break;
                }
                case 'system': {
                    const res = await adminAPI.getSystemHealth();
                    setSystemHealth(res.data?.data || null);
                    break;
                }
            }
        } catch (err) {
            console.error(`Failed to fetch ${section} data:`, err);
            setError(t('adminLoadError'));
        } finally {
            setLoading(false);
        }
    };

    const renderDashboard = () => (
        <>
            {dashboard ? (
                <>
                    <div className="admin-stats-grid">
                        <Card variant="green"><div className="admin-stat">
                            <span className="admin-stat-icon">👨‍🌾</span>
                            <div><p className="admin-stat-label">{t('totalFarmers')}</p><p className="admin-stat-value">{dashboard.total_farmers?.toLocaleString() || 0}</p></div>
                        </div></Card>
                        <Card variant="elevated"><div className="admin-stat">
                            <span className="admin-stat-icon">🛒</span>
                            <div><p className="admin-stat-label">{t('totalConsumers')}</p><p className="admin-stat-value">{dashboard.total_consumers?.toLocaleString() || 0}</p></div>
                        </div></Card>
                        <Card variant="elevated"><div className="admin-stat">
                            <span className="admin-stat-icon">💰</span>
                            <div><p className="admin-stat-label">{t('totalRevenue')}</p><p className="admin-stat-value">₹{((dashboard.total_revenue || 0) / 100000).toFixed(1)}L</p></div>
                        </div></Card>
                        <Card variant="elevated"><div className="admin-stat">
                            <span className="admin-stat-icon">📦</span>
                            <div><p className="admin-stat-label">{t('totalProducts')}</p><p className="admin-stat-value">{dashboard.total_products?.toLocaleString() || 0}</p></div>
                        </div></Card>
                        <Card variant="elevated"><div className="admin-stat">
                            <span className="admin-stat-icon">📋</span>
                            <div><p className="admin-stat-label">{t('totalOrdersAdmin')}</p><p className="admin-stat-value">{dashboard.total_orders?.toLocaleString() || 0}</p></div>
                        </div></Card>
                        <Card variant="elevated"><div className="admin-stat">
                            <span className="admin-stat-icon">📈</span>
                            <div><p className="admin-stat-label">{t('activeUsers')}</p><p className="admin-stat-value">{dashboard.active_users?.toLocaleString() || 0}</p></div>
                        </div></Card>
                    </div>

                    {dashboard.recent_orders && dashboard.recent_orders.length > 0 && (
                        <Card title={t('recentOrders')} icon="📋" variant="elevated">
                            <div className="table-container">
                                <table className="data-table">
                                    <thead>
                                        <tr>
                                            <th>{t('orderId')}</th>
                                            <th>{t('amount')}</th>
                                            <th>{t('status')}</th>
                                            <th>{t('date')}</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {dashboard.recent_orders.map(o => (
                                            <tr key={o.id}>
                                                <td><strong>#{o.id}</strong></td>
                                                <td>₹{o.total_price?.toLocaleString()}</td>
                                                <td><span className={`status-badge ${o.status === 'delivered' ? 'status-success' : 'status-warning'}`}>{o.status?.replace(/_/g, ' ')}</span></td>
                                                <td>{o.created_at ? new Date(o.created_at).toLocaleDateString() : '—'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </Card>
                    )}
                </>
            ) : (
                <div className="loading-placeholder">{t('loadingDashboard')}</div>
            )}
        </>
    );

    const renderUsers = (role) => (
        <Card title={role === 'farmer' ? t('allFarmers') : t('allBuyers')} subtitle={`${users.length} ${role === 'farmer' ? t('registeredFarmers') : t('registeredBuyers')}`} icon={role === 'farmer' ? '👨‍🌾' : '🛒'} variant="elevated">
            {users.length === 0 ? (
                <div className="empty-state" style={{ padding: '2rem', textAlign: 'center' }}>
                    {role === 'farmer' ? t('noFarmersYet') : t('noBuyersYet')}
                </div>
            ) : (
                <div className="table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>{t('name')}</th>
                                <th>{t('region')}</th>
                                <th>{t('role')}</th>
                                <th>{t('joined')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(u => (
                                <tr key={u.id}>
                                    <td><strong>#{u.id}</strong></td>
                                    <td>{u.name}</td>
                                    <td>{u.region || '—'}</td>
                                    <td><span className="type-badge">{u.role}</span></td>
                                    <td>{u.created_at ? new Date(u.created_at).toLocaleDateString() : '—'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </Card>
    );

    const renderTransactions = () => (
        <Card title={t('allTransactions')} subtitle={`${transactions.length} ${t('transactions')}`} icon="💳" variant="elevated">
            {transactions.length === 0 ? (
                <div className="empty-state" style={{ padding: '2rem', textAlign: 'center' }}>
                    {t('noTransactionsYet')}
                </div>
            ) : (
                <div className="table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>{t('txnId')}</th>
                                <th>{t('order')}</th>
                                <th>{t('amount')}</th>
                                <th>{t('status')}</th>
                                <th>{t('date')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {transactions.map(txn => (
                                <tr key={txn.id}>
                                    <td><strong>#{txn.id}</strong></td>
                                    <td>{t('order')} #{txn.order_id}</td>
                                    <td className="amount-cell">₹{txn.amount?.toLocaleString()}</td>
                                    <td><span className={`status-badge ${txn.status === 'completed' ? 'status-success' : txn.status === 'pending' ? 'status-warning' : 'status-failed'}`}>{txn.status}</span></td>
                                    <td>{txn.created_at ? new Date(txn.created_at).toLocaleDateString() : '—'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </Card>
    );

    const renderSystemHealth = () => (
        <Card title={t('systemHealth')} icon="🔧" variant="elevated">
            {systemHealth ? (
                <div className="metric-rows">
                    {Object.entries(systemHealth).map(([key, value]) => (
                        <div className="metric-row" key={key}>
                            <span>{key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</span>
                            <strong>{typeof value === 'object' ? JSON.stringify(value) : String(value)}</strong>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="empty-state" style={{ padding: '2rem', textAlign: 'center' }}>
                    {t('systemHealthUnavailable')}
                </div>
            )}
        </Card>
    );

    const sectionTitles = {
        dashboard: t('adminDashboard'),
        farmers: t('farmerManagement'),
        buyers: t('buyerManagement'),
        transactions: t('transactionHistory'),
        system: t('systemHealth'),
    };

    return (
        <div className="dashboard-page">
            <Navbar />
            <div className="admin-layout">
                {/* Admin Sidebar */}
                <aside className="admin-sidebar">
                    <div className="admin-sidebar-header">
                        <div className="admin-avatar">🔧</div>
                        <h3>{t('adminPanel')}</h3>
                        <p>{t('platformManagement')}</p>
                    </div>
                    <nav className="admin-nav">
                        {adminNavItems.map(item => (
                            <button
                                key={item.key}
                                className={`admin-nav-btn ${activeSection === item.key ? 'active' : ''}`}
                                onClick={() => setActiveSection(item.key)}
                            >
                                <span className="admin-nav-icon">{item.icon}</span>
                                <span>{item.label}</span>
                            </button>
                        ))}
                    </nav>
                </aside>

                {/* Main Content */}
                <main className="dashboard-main">
                    <div className="dashboard-content">
                        <div className="welcome-section">
                            <div>
                                <h1 className="welcome-title">{sectionTitles[activeSection]}</h1>
                                <p className="welcome-subtitle">{t('manageMonitorPlatform')}</p>
                            </div>
                            <Button variant="outline" icon="🔄" onClick={() => fetchSectionData(activeSection)}>
                                {t('refresh')}
                            </Button>
                        </div>

                        {error && (
                            <div className="error-banner" style={{ padding: '1rem', background: 'var(--red-50, #fef2f2)', borderRadius: '8px', color: 'var(--red-600, #dc2626)', marginBottom: '1rem' }}>
                                ⚠️ {error}
                            </div>
                        )}

                        {loading ? (
                            <div className="loading-placeholder" style={{ textAlign: 'center', padding: '3rem', color: 'var(--gray-500)' }}>
                                {t('loading')}
                            </div>
                        ) : (
                            <>
                                {activeSection === 'dashboard' && renderDashboard()}
                                {activeSection === 'farmers' && renderUsers('farmer')}
                                {activeSection === 'buyers' && renderUsers('consumer')}
                                {activeSection === 'transactions' && renderTransactions()}
                                {activeSection === 'system' && renderSystemHealth()}
                            </>
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
}
