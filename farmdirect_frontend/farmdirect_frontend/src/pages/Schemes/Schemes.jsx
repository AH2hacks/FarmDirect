import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar/Navbar';
import Sidebar from '../../components/Sidebar/Sidebar';
import Card from '../../components/Card/Card';
import { useLanguage } from '../../context/LanguageContext';
import { schemeAPI } from '../../services/api';
import './Schemes.css';

const FALLBACK_SCHEMES = [
    {
        id: 1,
        name: 'PM-KISAN',
        description: 'Direct income support of ₹6,000/year to farmer families in three equal installments.',
        eligibility: 'All land-holding farmer families',
        benefits: '₹6,000 per year',
        category: 'Income Support',
        link: 'https://pmkisan.gov.in'
    },
    {
        id: 2,
        name: 'PM Fasal Bima Yojana',
        description: 'Crop insurance scheme providing financial support to farmers suffering crop loss due to natural calamities.',
        eligibility: 'All farmers growing notified crops',
        benefits: 'Insurance coverage for crop loss',
        category: 'Insurance',
        link: 'https://pmfby.gov.in'
    },
    {
        id: 3,
        name: 'Soil Health Card Scheme',
        description: 'Provides soil health cards to farmers with crop-wise recommendations for nutrients and fertilizers.',
        eligibility: 'All farmers',
        benefits: 'Free soil testing and recommendations',
        category: 'Agriculture Support',
        link: 'https://soilhealth.dac.gov.in'
    },
    {
        id: 4,
        name: 'Kisan Credit Card (KCC)',
        description: 'Provides affordable credit to farmers for agriculture and allied activities.',
        eligibility: 'Farmers, fishermen, animal husbandry',
        benefits: 'Credit at subsidized interest rates (4%)',
        category: 'Finance',
        link: 'https://www.pmkisan.gov.in'
    },
    {
        id: 5,
        name: 'e-NAM (National Agriculture Market)',
        description: 'Online trading platform for agricultural commodities promoting transparent price discovery.',
        eligibility: 'Registered farmers and traders',
        benefits: 'Better prices through transparent bidding',
        category: 'Market Access',
        link: 'https://enam.gov.in'
    },
    {
        id: 6,
        name: 'Paramparagat Krishi Vikas Yojana',
        description: 'Promotes organic farming through adoption of organic village clusters.',
        eligibility: 'Farmer groups in clusters of 50 acres',
        benefits: '₹50,000/hectare for 3 years',
        category: 'Organic Farming',
        link: 'https://pgsindia-ncof.gov.in'
    }
];

const CATEGORY_ICONS = {
    'Income Support': '💰',
    'Insurance': '🛡️',
    'Agriculture Support': '🌾',
    'Finance': '🏦',
    'Market Access': '🏪',
    'Organic Farming': '🌿',
};

export default function Schemes() {
    const { t } = useLanguage();
    const [schemes, setSchemes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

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

    useEffect(() => {
        fetchSchemes();
    }, []);

    const fetchSchemes = async () => {
        setLoading(true);
        try {
            const res = await schemeAPI.getSchemes();
            const data = res.data?.data?.schemes || [];
            setSchemes(data.length > 0 ? data : FALLBACK_SCHEMES);
        } catch {
            setSchemes(FALLBACK_SCHEMES);
        } finally {
            setLoading(false);
        }
    };

    const categories = ['all', ...new Set(schemes.map(s => s.category))];
    const filtered = filter === 'all' ? schemes : schemes.filter(s => s.category === filter);

    return (
        <div className="dashboard-page">
            <Navbar />
            <div className="dashboard-layout">
                <Sidebar
                    items={sidebarItems}
                    title={t('farmerDashboard')}
                    subtitle={t('governmentSchemes')}
                    avatar="👨‍🌾"
                />
                <main className="dashboard-main">
                    <div className="dashboard-content">
                        <div className="welcome-section">
                            <div>
                                <h1 className="welcome-title">{t('governmentSchemes')} 🏛️</h1>
                                <p className="welcome-subtitle">{t('exploreSchemes')}</p>
                            </div>
                        </div>

                        {/* Category Filter */}
                        <div className="scheme-filters">
                            {categories.map(cat => (
                                <button
                                    key={cat}
                                    className={`category-pill ${filter === cat ? 'active' : ''}`}
                                    onClick={() => setFilter(cat)}
                                >
                                    {cat === 'all' ? t('allSchemes') : cat}
                                </button>
                            ))}
                        </div>

                        {loading ? (
                            <div className="loading-placeholder">{t('loadingSchemes')}</div>
                        ) : (
                            <div className="schemes-grid">
                                {filtered.map(scheme => (
                                    <Card key={scheme.id} variant="elevated" className="scheme-card">
                                        <div className="scheme-icon">
                                            {CATEGORY_ICONS[scheme.category] || '📋'}
                                        </div>
                                        <div className="scheme-body">
                                            <span className="scheme-category">{scheme.category}</span>
                                            <h3 className="scheme-name">{scheme.name}</h3>
                                            <p className="scheme-desc">{scheme.description}</p>
                                            <div className="scheme-details">
                                                <div className="scheme-detail">
                                                    <span>{t('eligibility')}</span>
                                                    <strong>{scheme.eligibility}</strong>
                                                </div>
                                                <div className="scheme-detail">
                                                    <span>{t('benefits')}</span>
                                                    <strong>{scheme.benefits}</strong>
                                                </div>
                                            </div>
                                            {scheme.link && (
                                                <a
                                                    href={scheme.link}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="scheme-link"
                                                >
                                                    {t('learnMore')} →
                                                </a>
                                            )}
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
}
