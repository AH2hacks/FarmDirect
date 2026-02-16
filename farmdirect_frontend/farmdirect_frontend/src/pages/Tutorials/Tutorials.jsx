import { useState } from 'react';
import Navbar from '../../components/Navbar/Navbar';
import Sidebar from '../../components/Sidebar/Sidebar';
import Card from '../../components/Card/Card';
import Button from '../../components/Button/Button';
import { useLanguage } from '../../context/LanguageContext';
import './Tutorials.css';

export default function Tutorials() {
    const { t } = useLanguage();
    const [activeCategory, setActiveCategory] = useState('all');

    const sidebarItems = [
        { path: '/farmer/dashboard', label: t('overview'), icon: '🏠' },
        { path: '/farmer/products', label: t('myProducts'), icon: '📦' },
        { path: '/farmer/market-insights', label: t('marketInsights'), icon: '📊' },
        { path: '/farmer/logistics', label: t('logistics'), icon: '🚛' },
        { path: '/farmer/tutorials', label: t('tutorials'), icon: '📚', exact: true },
        { path: '/farmer/schemes', label: t('govtSchemes'), icon: '🏛️' },
        { path: '/farmer/export-guidance', label: t('exportGuidance'), icon: '🌍' },
        { path: '/farmer/payments', label: t('payments'), icon: '💳' },
    ];

    const tutorials = [
        {
            id: 1,
            title: 'Modern Drip Irrigation',
            category: 'technique',
            duration: '12 min',
            thumbnail: '💧',
            description: 'Learn how to save water and increase yield with drip irrigation systems.',
            level: t('beginner')
        },
        {
            id: 2,
            title: 'Organic Fertilizer Making',
            category: 'organic',
            duration: '18 min',
            thumbnail: '🌱',
            description: 'Step-by-step guide to making Vermicompost at your farm.',
            level: t('intermediate')
        },
        {
            id: 3,
            title: 'Export Quality Standards',
            category: 'business',
            duration: '15 min',
            thumbnail: '🌍',
            description: 'Understanding global standards for exporting vegetables and fruits.',
            level: t('advanced')
        },
        {
            id: 4,
            title: 'Pest Management without Chemicals',
            category: 'organic',
            duration: '10 min',
            thumbnail: '🐞',
            description: 'Natural ways to protect your crops from common pests.',
            level: t('beginner')
        },
        {
            id: 5,
            title: 'Using the FarmDirect App',
            category: 'platform',
            duration: '5 min',
            thumbnail: '📱',
            description: 'How to list products and get the best prices on our platform.',
            level: t('beginner')
        }
    ];

    const categories = [
        { id: 'all', label: t('all') },
        { id: 'technique', label: t('farmingTechniques') },
        { id: 'organic', label: t('organicFarming') },
        { id: 'business', label: t('businessExports') },
        { id: 'platform', label: t('platformGuide') },
    ];

    const filteredTutorials = activeCategory === 'all'
        ? tutorials
        : tutorials.filter(tut => tut.category === activeCategory);

    return (
        <div className="dashboard-page">
            <Navbar />
            <div className="dashboard-layout">
                <Sidebar
                    items={sidebarItems}
                    title={t('farmerDashboard')}
                    subtitle={t('learningCenter')}
                    avatar="👨‍🌾"
                />
                <main className="dashboard-main">
                    <div className="dashboard-content">
                        <div className="welcome-section">
                            <div>
                                <h1 className="welcome-title">{t('farmerTutorials')} 📚</h1>
                                <p className="welcome-subtitle">{t('learnModern')}</p>
                            </div>
                        </div>

                        {/* Category Filter */}
                        <div className="tutorial-categories">
                            {categories.map(cat => (
                                <button
                                    key={cat.id}
                                    className={`category-pill ${activeCategory === cat.id ? 'active' : ''}`}
                                    onClick={() => setActiveCategory(cat.id)}
                                >
                                    {cat.label}
                                </button>
                            ))}
                        </div>

                        {/* Tutorials Grid */}
                        <div className="tutorials-grid">
                            {filteredTutorials.map(tutorial => (
                                <Card key={tutorial.id} variant="elevated" className="tutorial-card">
                                    <div className="tutorial-thumbnail">
                                        <span className="thumbnail-icon">{tutorial.thumbnail}</span>
                                        <span className="tutorial-duration">{tutorial.duration}</span>
                                    </div>
                                    <div className="tutorial-content">
                                        <div className="tutorial-badges">
                                            <span className="badge-level">{tutorial.level}</span>
                                        </div>
                                        <h3 className="tutorial-title">{tutorial.title}</h3>
                                        <p className="tutorial-desc">{tutorial.description}</p>
                                        <Button variant="outline" size="sm" fullWidth icon="▶️">
                                            {t('watchNow')}
                                        </Button>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
