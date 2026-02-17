import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar/Navbar';
import Sidebar from '../../components/Sidebar/Sidebar';
import Card from '../../components/Card/Card';
import Button from '../../components/Button/Button';
import { useLanguage } from '../../context/LanguageContext';
import { schemeAPI } from '../../services/api';
import './Schemes.css';

const CATEGORY_ICONS = {
    'Income Support': '💰', 'Insurance': '🛡️', 'Loan': '🏦',
    'Market Access': '🏪', 'Organic Farming': '🌿', 'Subsidy': '🎁',
    'Infrastructure': '🏗️', 'Advisory': '📋',
};
const CATEGORY_COLORS = {
    'Income Support': '#16a34a', 'Insurance': '#dc2626', 'Loan': '#2563eb',
    'Market Access': '#7c3aed', 'Organic Farming': '#059669', 'Subsidy': '#d97706',
    'Infrastructure': '#4f46e5', 'Advisory': '#0891b2',
};
const UPDATE_ICONS = { disbursement: '💸', deadline: '⏰', update: '📢', milestone: '🏆' };

export default function Schemes() {
    const { t } = useLanguage();
    const [schemes, setSchemes] = useState([]);
    const [categories, setCategories] = useState([]);
    const [recentUpdates, setRecentUpdates] = useState([]);
    const [lastSynced, setLastSynced] = useState('');
    const [source, setSource] = useState('');
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [expandedScheme, setExpandedScheme] = useState(null);

    const sidebarItems = [
        { path: '/farmer/dashboard', label: t('overview'), icon: '🏠' },
        { path: '/farmer/products', label: t('myProducts'), icon: '📦' },
        { path: '/farmer/market-insights', label: t('marketInsights'), icon: '📊' },
        { path: '/farmer/logistics', label: t('logistics'), icon: '🚛' },
        { path: '/farmer/tutorials', label: t('tutorials'), icon: '📚' },
        { path: '/farmer/schemes', label: t('govtSchemes'), icon: '🏛️', exact: true },
        { path: '/farmer/export-guidance', label: t('exportGuidance'), icon: '🌍' },
        { path: '/farmer/payments', label: t('payments'), icon: '💳' },
    ];

    useEffect(() => { fetchSchemes(); }, [filter]);

    const fetchSchemes = async () => {
        setLoading(true);
        try {
            const params = {};
            if (filter !== 'all') params.category = filter;
            if (searchQuery) params.search = searchQuery;
            const res = await schemeAPI.getSchemes(params);
            const data = res.data?.data;
            setSchemes(data?.schemes || []);
            if (data?.categories) setCategories(data.categories);
            if (data?.recent_updates) setRecentUpdates(data.recent_updates);
            if (data?.last_synced) setLastSynced(data.last_synced);
            if (data?.source) setSource(data.source);
        } catch (err) {
            console.error('Failed to fetch schemes:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => { e.preventDefault(); fetchSchemes(); };
    const toggleExpand = (id) => setExpandedScheme(expandedScheme === id ? null : id);
    const formatCount = (n) => {
        if (n >= 100000) return (n / 100000).toFixed(1) + 'L';
        if (n >= 1000) return (n / 1000).toFixed(0) + 'K';
        return n.toString();
    };

    const displayCategories = categories.length > 0 ? categories
        : [...new Set(schemes.map(s => s.category))].filter(Boolean).sort();

    return (
        <div className="dashboard-page">
            <Navbar />
            <div className="dashboard-layout">
                <Sidebar items={sidebarItems} title={t('farmerDashboard')} subtitle={t('governmentSchemes')} avatar="👨‍🌾" />
                <main className="dashboard-main">
                    <div className="dashboard-content">
                        <div className="welcome-section">
                            <div>
                                <h1 className="welcome-title">{t('governmentSchemes')} 🏛️</h1>
                                <p className="welcome-subtitle">{t('exploreSchemes')}</p>
                            </div>
                            {lastSynced && (
                                <div className="sync-badge">
                                    <span className="sync-dot"></span>
                                    Synced: {lastSynced}
                                    {source && <span className="sync-source"> · {source}</span>}
                                </div>
                            )}
                        </div>

                        {/* News Ticker */}
                        {recentUpdates.length > 0 && (
                            <div className="news-ticker">
                                <span className="ticker-label">📰 Latest Updates</span>
                                <div className="ticker-content">
                                    {recentUpdates.map((u, i) => (
                                        <div className="ticker-item" key={i}>
                                            <span className="ticker-icon">{UPDATE_ICONS[u.type] || '📢'}</span>
                                            <span className="ticker-date">{u.date}</span>
                                            <strong>{u.title}</strong>
                                            <span className="ticker-desc"> — {u.description}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Search */}
                        <form className="scheme-search-bar" onSubmit={handleSearch}>
                            <input type="text" placeholder="🔍 Search by name, benefit, or eligibility..." value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)} className="scheme-search-input" />
                            <Button type="submit" variant="primary" size="sm">Search</Button>
                        </form>

                        {/* Category Filter */}
                        <div className="scheme-filters">
                            <button className={`category-pill ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>All Schemes</button>
                            {displayCategories.map(cat => (
                                <button key={cat} className={`category-pill ${filter === cat ? 'active' : ''}`} onClick={() => setFilter(cat)}
                                    style={filter === cat ? { background: CATEGORY_COLORS[cat], borderColor: CATEGORY_COLORS[cat] } : {}}>
                                    {CATEGORY_ICONS[cat] || '📋'} {cat}
                                </button>
                            ))}
                        </div>

                        {/* Schemes List */}
                        {loading ? (
                            <div className="skeleton-list">
                                {[1, 2, 3, 4].map(i => (<div className="skeleton-card" key={i}><div className="skeleton-line w60"></div><div className="skeleton-line w100"></div><div className="skeleton-line w80"></div></div>))}
                            </div>
                        ) : schemes.length === 0 ? (
                            <div className="empty-state" style={{ padding: '3rem', textAlign: 'center' }}>No schemes found.</div>
                        ) : (
                            <div className="schemes-list">
                                {schemes.map(scheme => {
                                    const isExpanded = expandedScheme === scheme.id;
                                    const catColor = CATEGORY_COLORS[scheme.category] || '#16a34a';
                                    return (
                                        <div key={scheme.id} className={`scheme-card-v2 ${isExpanded ? 'expanded' : ''}`} onClick={() => toggleExpand(scheme.id)}>
                                            <div className="scheme-card-header">
                                                <div className="scheme-card-left">
                                                    <div className="scheme-icon-badge" style={{ background: catColor }}>
                                                        {CATEGORY_ICONS[scheme.category] || '📋'}
                                                    </div>
                                                    <div className="scheme-card-info">
                                                        <div className="scheme-top-row">
                                                            <span className="scheme-category-tag" style={{ color: catColor }}>{scheme.category}</span>
                                                            {scheme.tags && scheme.tags.map((tag, i) => (
                                                                <span className="scheme-tag" key={i}>{tag}</span>
                                                            ))}
                                                        </div>
                                                        <h3 className="scheme-name-v2">{scheme.name}</h3>
                                                        <p className="scheme-desc-v2">{scheme.description}</p>
                                                        <div className="scheme-quick-meta">
                                                            {scheme.last_updated && <span className="meta-mini">🕐 {scheme.last_updated}</span>}
                                                            {scheme.applications_this_month && (
                                                                <span className="meta-mini">📊 {formatCount(scheme.applications_this_month)} applications this month</span>
                                                            )}
                                                            {scheme.application_status && (
                                                                <span className={`meta-mini status-mini ${scheme.application_status === 'Always Open' ? 'open' : scheme.application_status === 'Open' ? 'open' : 'closed'}`}>
                                                                    {scheme.application_status === 'Always Open' ? '🟢 Always Open' :
                                                                        scheme.application_status === 'Open' ? `🟢 Open · ${scheme.days_left}d left` : '🔴 Closed'}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="scheme-card-right">
                                                    {scheme.budget_2024_25 && <div className="scheme-budget-badge">💰 {scheme.budget_2024_25}</div>}
                                                    {scheme.popularity && (
                                                        <div className="popularity-ring" title={`${scheme.popularity}% popularity`}>
                                                            <svg viewBox="0 0 36 36" className="pop-svg">
                                                                <path className="pop-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                                                                <path className="pop-fill" strokeDasharray={`${scheme.popularity}, 100`}
                                                                    style={{ stroke: catColor }}
                                                                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                                                            </svg>
                                                            <span className="pop-text">{scheme.popularity}</span>
                                                        </div>
                                                    )}
                                                    <span className="expand-arrow">{isExpanded ? '▲' : '▼'}</span>
                                                </div>
                                            </div>

                                            {isExpanded && (
                                                <div className="scheme-expanded animate-fade-in">
                                                    <div className="scheme-detail-grid">
                                                        <div className="detail-box"><span className="detail-label">✅ Eligibility</span><p>{scheme.eligibility}</p></div>
                                                        <div className="detail-box"><span className="detail-label">🎁 Benefits</span><p>{scheme.benefits}</p></div>
                                                        <div className="detail-box"><span className="detail-label">📝 How to Apply</span><p>{scheme.how_to_apply || 'Contact local agriculture office'}</p></div>
                                                        <div className="detail-box"><span className="detail-label">📄 Documents</span><p>{scheme.documents_required || 'Aadhaar, Land Records'}</p></div>
                                                    </div>
                                                    {scheme.application_deadline && (
                                                        <div className="deadline-bar">
                                                            ⏰ Application Deadline: <strong>{scheme.application_deadline}</strong>
                                                            <span className="days-countdown"> ({scheme.days_left} days remaining)</span>
                                                        </div>
                                                    )}
                                                    <div className="scheme-meta-row">
                                                        {scheme.ministry && <span className="meta-tag">🏛️ {scheme.ministry}</span>}
                                                        {scheme.launched && <span className="meta-tag">📅 {scheme.launched}</span>}
                                                        {scheme.beneficiaries && <span className="meta-tag">👥 {scheme.beneficiaries}</span>}
                                                        {scheme.helpline && <span className="meta-tag helpline-tag">📞 {scheme.helpline}</span>}
                                                        {scheme.last_synced && <span className="meta-tag sync-tag">🔄 {scheme.last_synced}</span>}
                                                    </div>
                                                    <div className="scheme-actions">
                                                        {scheme.link && (
                                                            <a href={scheme.link} target="_blank" rel="noopener noreferrer" className="scheme-apply-btn" onClick={e => e.stopPropagation()}>
                                                                🌐 Visit Official Website →
                                                            </a>
                                                        )}
                                                        {scheme.helpline && scheme.helpline.match(/\d/) && (
                                                            <a href={`tel:${scheme.helpline.split('/')[0].trim()}`} className="scheme-call-btn" onClick={e => e.stopPropagation()}>
                                                                📞 Call Helpline
                                                            </a>
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
}
