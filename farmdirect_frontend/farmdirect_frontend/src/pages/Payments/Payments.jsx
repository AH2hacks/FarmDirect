import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar/Navbar';
import Sidebar from '../../components/Sidebar/Sidebar';
import Card from '../../components/Card/Card';
import Button from '../../components/Button/Button';
import { useLanguage } from '../../context/LanguageContext';
import { orderAPI, paymentAPI } from '../../services/api';
import './Payments.css';

export default function Payments() {
    const { t } = useLanguage();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState('upi');

    const sidebarItems = [
        { path: '/farmer/dashboard', label: t('overview'), icon: '🏠' },
        { path: '/farmer/products', label: t('myProducts'), icon: '📦' },
        { path: '/farmer/market-insights', label: t('marketInsights'), icon: '📊' },
        { path: '/farmer/logistics', label: t('logistics'), icon: '🚛' },
        { path: '/farmer/tutorials', label: t('tutorials'), icon: '📚' },
        { path: '/farmer/schemes', label: t('govtSchemes'), icon: '🏛️' },
        { path: '/farmer/export-guidance', label: t('exportGuidance'), icon: '🌍' },
        { path: '/farmer/payments', label: t('payments'), icon: '💳', exact: true },
    ];

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await orderAPI.listOrders();
            setOrders(res.data?.data?.orders || []);
        } catch (err) {
            console.error('Failed to fetch orders:', err);
            setError(t('errorLoading'));
        } finally {
            setLoading(false);
        }
    };

    const deliveredOrders = orders.filter(o => o.status === 'delivered');
    const pendingOrders = orders.filter(o => ['created', 'pending_payment', 'confirmed', 'in_transit'].includes(o.status));
    const totalEarnings = deliveredOrders.reduce((sum, o) => sum + (o.total_price || 0), 0);
    const pendingAmount = pendingOrders.reduce((sum, o) => sum + (o.total_price || 0), 0);
    const completedCount = deliveredOrders.length;
    const totalCount = orders.length || 1;

    const getStatusClass = (status) => {
        switch (status) {
            case 'delivered': return 'status-success';
            case 'pending_payment':
            case 'confirmed': return 'status-warning';
            case 'cancelled': return 'status-failed';
            case 'in_transit': return 'status-info';
            default: return '';
        }
    };

    const formatStatus = (status) => {
        return (status || '').replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    };

    const handleCheckPayment = async (orderId) => {
        try {
            const res = await paymentAPI.getPaymentStatus(orderId);
            const payment = res.data?.data;
            if (payment) {
                alert(`${t('status')}: ${payment.status}\n${t('amount')}: ₹${payment.amount}\n${t('paymentMethod')}: ${payment.method || 'N/A'}`);
            }
        } catch (err) {
            alert(t('errorLoading'));
        }
    };

    return (
        <div className="dashboard-page">
            <Navbar />
            <div className="dashboard-layout">
                <Sidebar
                    items={sidebarItems}
                    title={t('farmerDashboard')}
                    subtitle={t('managePayments')}
                    avatar="👨‍🌾"
                />
                <main className="dashboard-main">
                    <div className="dashboard-content">
                        <div className="welcome-section">
                            <div>
                                <h1 className="welcome-title">{t('paymentsTransactions')}</h1>
                                <p className="welcome-subtitle">{t('trackEarnings')}</p>
                            </div>
                        </div>

                        {error && (
                            <div className="error-banner" style={{ padding: '1rem', background: 'var(--red-50, #fef2f2)', borderRadius: '8px', color: 'var(--red-600, #dc2626)', marginBottom: '1rem' }}>
                                ⚠️ {error}
                            </div>
                        )}

                        {/* Payment Stats */}
                        <div className="payment-stats">
                            <Card variant="green">
                                <div className="pay-stat">
                                    <span className="pay-stat-icon">💰</span>
                                    <div>
                                        <p className="pay-stat-label">{t('totalEarnings')}</p>
                                        <p className="pay-stat-value">₹{loading ? '...' : totalEarnings.toLocaleString()}</p>
                                    </div>
                                </div>
                            </Card>
                            <Card variant="elevated">
                                <div className="pay-stat">
                                    <span className="pay-stat-icon">⏳</span>
                                    <div>
                                        <p className="pay-stat-label">{t('pending')}</p>
                                        <p className="pay-stat-value pending-val">₹{loading ? '...' : pendingAmount.toLocaleString()}</p>
                                    </div>
                                </div>
                            </Card>
                            <Card variant="elevated">
                                <div className="pay-stat">
                                    <span className="pay-stat-icon">✅</span>
                                    <div>
                                        <p className="pay-stat-label">{t('completed')}</p>
                                        <p className="pay-stat-value">{loading ? '...' : `${completedCount} ${t('orders')}`}</p>
                                    </div>
                                </div>
                            </Card>
                        </div>

                        <div className="payments-layout">
                            {/* Payment Method */}
                            <Card title={t('paymentMethod')} icon="💳" variant="elevated">
                                <div className="payment-methods">
                                    <div
                                        className={`method-card ${paymentMethod === 'upi' ? 'active' : ''}`}
                                        onClick={() => setPaymentMethod('upi')}
                                    >
                                        <div className="method-icon">📱</div>
                                        <div>
                                            <h4>{t('upiPayment')}</h4>
                                            <p>{t('payViaUPI')}</p>
                                        </div>
                                        {paymentMethod === 'upi' && <span className="method-check">✓</span>}
                                    </div>

                                    <div
                                        className={`method-card ${paymentMethod === 'bank' ? 'active' : ''}`}
                                        onClick={() => setPaymentMethod('bank')}
                                    >
                                        <div className="method-icon">🏦</div>
                                        <div>
                                            <h4>{t('bankTransfer')}</h4>
                                            <p>{t('directBankTransfer')}</p>
                                        </div>
                                        {paymentMethod === 'bank' && <span className="method-check">✓</span>}
                                    </div>
                                </div>

                                {paymentMethod === 'upi' && (
                                    <div className="payment-details animate-fade-in">
                                        <div className="form-group">
                                            <label>{t('upiId')}</label>
                                            <input type="text" placeholder="yourname@upi" />
                                        </div>
                                        <Button variant="primary" fullWidth icon="💸">{t('withdrawToUPI')}</Button>
                                    </div>
                                )}

                                {paymentMethod === 'bank' && (
                                    <div className="payment-details animate-fade-in">
                                        <div className="form-group">
                                            <label>{t('accountHolder')}</label>
                                            <input type="text" placeholder={t('yourName')} />
                                        </div>
                                        <div className="form-row">
                                            <div className="form-group">
                                                <label>{t('accountNumber')}</label>
                                                <input type="text" placeholder={t('accountNumber')} />
                                            </div>
                                            <div className="form-group">
                                                <label>{t('ifscCode')}</label>
                                                <input type="text" placeholder={t('ifscCode')} />
                                            </div>
                                        </div>
                                        <Button variant="primary" fullWidth icon="🏦">{t('withdrawToBank')}</Button>
                                    </div>
                                )}
                            </Card>

                            {/* Payment Summary */}
                            <Card title={t('paymentSummary')} icon="📊" variant="elevated">
                                <div className="pay-summary-chart">
                                    <div className="donut-chart">
                                        <svg viewBox="0 0 120 120">
                                            <circle cx="60" cy="60" r="50" fill="none" stroke="var(--gray-200)" strokeWidth="12" />
                                            <circle
                                                cx="60" cy="60" r="50"
                                                fill="none" stroke="var(--green-500)" strokeWidth="12"
                                                strokeDasharray={`${(completedCount / totalCount) * 314} 314`}
                                                strokeLinecap="round"
                                                transform="rotate(-90 60 60)"
                                            />
                                            <text x="60" y="55" textAnchor="middle" fontSize="14" fontWeight="800" fill="var(--gray-800)">
                                                {Math.round((completedCount / totalCount) * 100)}%
                                            </text>
                                            <text x="60" y="72" textAnchor="middle" fontSize="9" fill="var(--gray-500)">
                                                {t('completionRate')}
                                            </text>
                                        </svg>
                                    </div>
                                    <div className="pay-summary-legend">
                                        <div className="legend-item">
                                            <span className="legend-dot green"></span>
                                            {t('delivered')} ({completedCount})
                                        </div>
                                        <div className="legend-item">
                                            <span className="legend-dot orange"></span>
                                            {t('pending')} ({pendingOrders.length})
                                        </div>
                                        <div className="legend-item">
                                            <span className="legend-dot red"></span>
                                            {t('cancelled')} ({orders.filter(o => o.status === 'cancelled').length})
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        </div>

                        {/* Order Payment History */}
                        <Card title={t('orderPaymentHistory')} icon="📋" variant="elevated">
                            {loading ? (
                                <div className="loading-placeholder">{t('loadingOrders')}</div>
                            ) : orders.length === 0 ? (
                                <div className="empty-state" style={{ padding: '2rem', textAlign: 'center' }}>
                                    {t('noOrders')}
                                </div>
                            ) : (
                                <div className="table-container">
                                    <table className="data-table">
                                        <thead>
                                            <tr>
                                                <th>{t('orderId')}</th>
                                                <th>{t('amount')}</th>
                                                <th>{t('quantity')}</th>
                                                <th>{t('date')}</th>
                                                <th>{t('status')}</th>
                                                <th>{t('action')}</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {orders.map(o => (
                                                <tr key={o.id}>
                                                    <td><strong>#{o.id}</strong></td>
                                                    <td className="amount-cell">₹{o.total_price?.toLocaleString()}</td>
                                                    <td>{o.quantity}</td>
                                                    <td>{o.created_at ? new Date(o.created_at).toLocaleDateString() : '—'}</td>
                                                    <td><span className={`status-badge ${getStatusClass(o.status)}`}>{formatStatus(o.status)}</span></td>
                                                    <td>
                                                        <Button variant="outline" size="sm" onClick={() => handleCheckPayment(o.id)}>
                                                            💳 {t('check')}
                                                        </Button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </Card>
                    </div>
                </main>
            </div>
        </div>
    );
}
