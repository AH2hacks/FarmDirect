import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar/Navbar';
import Footer from '../../components/Footer/Footer';
import Button from '../../components/Button/Button';
import { useLanguage } from '../../context/LanguageContext';
import './Landing.css';

export default function Landing() {
    const { t } = useLanguage();

    const features = [
        { icon: '🤖', title: t('aiDemandForecasting'), desc: t('aiDemandForecastingDesc') },
        { icon: '📊', title: t('marketPriceUpdates'), desc: t('marketPriceUpdatesDesc') },
        { icon: '🚛', title: t('logisticsIntegration'), desc: t('logisticsIntegrationDesc') },
        { icon: '💳', title: t('digitalPayments'), desc: t('digitalPaymentsDesc') },
        { icon: '🌍', title: t('multilingualSupport'), desc: t('multilingualSupportDesc') },
        { icon: '⭐', title: t('verifiedFarmers'), desc: t('verifiedFarmersDesc') },
    ];

    const audiences = [
        { icon: '👨‍🌾', title: t('farmers'), desc: t('farmersDesc') },
        { icon: '🏪', title: t('retailers'), desc: t('retailersDesc') },
        { icon: '🏢', title: t('wholesalers'), desc: t('wholesalersDesc') },
        { icon: '🏨', title: t('institutions'), desc: t('institutionsDesc') },
        { icon: '📦', title: t('exporters'), desc: t('exportersDesc') },
    ];

    return (
        <div className="landing-page">
            <Navbar />

            {/* Hero Section */}
            <section className="hero" id="hero">
                <div className="hero-overlay"></div>
                <div className="hero-content animate-fade-in-up">
                    <h1 className="hero-title">Farm<span className="hero-highlight">Direct</span></h1>
                    <p className="hero-subtitle">
                        {t('heroSubtitle')}
                    </p>
                    <div className="hero-actions">
                        <Link to="/farmer/register">
                            <Button variant="white" size="lg" icon="🌱">{t('registerAsFarmer')}</Button>
                        </Link>
                        <Link to="/buyer/register">
                            <Button variant="secondary" size="lg" icon="🛒" className="hero-btn-buyer">{t('registerAsBuyer')}</Button>
                        </Link>
                        <Link to="/login">
                            <Button variant="primary" size="lg" className="hero-btn-login">{t('login')}</Button>
                        </Link>
                    </div>
                </div>
            </section>

            {/* About Section */}
            <section className="about-section" id="about">
                <div className="container">
                    <h2 className="section-title">{t('aboutUs')}</h2>
                    <p className="about-text">
                        {t('aboutText')}
                    </p>
                </div>
            </section>

            {/* How It Works */}
            <section className="how-section" id="how-it-works">
                <div className="container">
                    <h2 className="section-title">{t('howItWorks')}</h2>
                    <p className="section-subtitle">{t('threeSteps')}</p>
                    <div className="how-grid">
                        <div className="how-step">
                            <div className="how-step-icon">📋</div>
                            <div className="how-step-number">1</div>
                            <h3>{t('list')}</h3>
                            <p>{t('listDesc')}</p>
                        </div>
                        <div className="how-connector">→</div>
                        <div className="how-step">
                            <div className="how-step-icon">🤝</div>
                            <div className="how-step-number">2</div>
                            <h3>{t('sell')}</h3>
                            <p>{t('sellDesc')}</p>
                        </div>
                        <div className="how-connector">→</div>
                        <div className="how-step">
                            <div className="how-step-icon">💰</div>
                            <div className="how-step-number">3</div>
                            <h3>{t('getPaid')}</h3>
                            <p>{t('getPaidDesc')}</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Key Features */}
            <section className="features-section" id="features">
                <div className="container">
                    <h2 className="section-title">{t('keyAiFeatures')}</h2>
                    <p className="section-subtitle">{t('poweredByAi')}</p>
                    <div className="features-grid">
                        {features.map((feature, i) => (
                            <div className="feature-card" key={i} style={{ animationDelay: `${i * 100}ms` }}>
                                <div className="feature-icon">{feature.icon}</div>
                                <h3 className="feature-title">{feature.title}</h3>
                                <p className="feature-desc">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Target Audience */}
            <section className="audience-section" id="audience">
                <div className="container">
                    <h2 className="section-title">{t('whoIsItFor')}</h2>
                    <p className="section-subtitle">{t('servesValueChain')}</p>
                    <div className="audience-grid">
                        {audiences.map((a, i) => (
                            <div className="audience-card" key={i}>
                                <div className="audience-icon">{a.icon}</div>
                                <h3>{a.title}</h3>
                                <p>{a.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="cta-section">
                <div className="container">
                    <div className="cta-content">
                        <h2>{t('ctaTitle')}</h2>
                        <p>{t('ctaSubtitle')}</p>
                        <div className="cta-actions">
                            <Link to="/farmer/register">
                                <Button variant="white" size="lg" icon="🌱">{t('getStartedFree')}</Button>
                            </Link>
                            <Link to="/login">
                                <Button variant="outline" size="lg" className="cta-login-btn">{t('loginToDashboard')}</Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    );
}
