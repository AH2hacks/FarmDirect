import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import './Footer.css';

export default function Footer() {
    const { t } = useLanguage();

    return (
        <footer className="footer" id="main-footer">
            <div className="footer-container">
                <div className="footer-grid">
                    <div className="footer-brand">
                        <Link to="/" className="footer-logo">
                            <span className="footer-logo-icon">🌾</span>
                            <span className="footer-logo-text">FarmDirect</span>
                        </Link>
                        <p className="footer-desc">
                            {t('footerDesc')}
                        </p>
                        <div className="footer-socials">
                            <a href="#" className="social-link" aria-label="Facebook">📘</a>
                            <a href="#" className="social-link" aria-label="Twitter">🐦</a>
                            <a href="#" className="social-link" aria-label="Instagram">📸</a>
                            <a href="#" className="social-link" aria-label="YouTube">📺</a>
                        </div>
                    </div>

                    <div className="footer-links-group">
                        <h4 className="footer-heading">{t('platform')}</h4>
                        <Link to="/farmer/register" className="footer-link">{t('forFarmers')}</Link>
                        <Link to="/buyer/register" className="footer-link">{t('forBuyers')}</Link>
                        <Link to="/login" className="footer-link">{t('login')}</Link>
                        <a href="#features" className="footer-link">{t('features')}</a>
                    </div>

                    <div className="footer-links-group">
                        <h4 className="footer-heading">{t('resources')}</h4>
                        <a href="#" className="footer-link">{t('helpCenter')}</a>
                        <a href="#" className="footer-link">{t('blog')}</a>
                        <a href="#" className="footer-link">{t('apiDocs')}</a>
                        <a href="#" className="footer-link">{t('community')}</a>
                    </div>

                    <div className="footer-links-group">
                        <h4 className="footer-heading">{t('legal')}</h4>
                        <a href="#" className="footer-link">{t('privacyPolicy')}</a>
                        <a href="#" className="footer-link">{t('termsOfService')}</a>
                        <a href="#" className="footer-link">{t('cookiePolicy')}</a>
                        <a href="#" className="footer-link">{t('contactUs')}</a>
                    </div>
                </div>

                <div className="footer-bottom">
                    <p>{t('copyright')}</p>
                </div>
            </div>
        </footer>
    );
}
