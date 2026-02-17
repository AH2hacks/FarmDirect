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
                    </div>

                    <div className="footer-links-group">
                        <h4 className="footer-heading">{t('platform')}</h4>
                        <Link to="/farmer/register" className="footer-link">{t('forFarmers')}</Link>
                        <Link to="/buyer/register" className="footer-link">{t('forBuyers')}</Link>
                        <Link to="/login" className="footer-link">{t('login')}</Link>
                        <a href="#features" className="footer-link">{t('features')}</a>
                    </div>

                    <div className="footer-links-group">
                        <h4 className="footer-heading">{t('contactUs')}</h4>
                        <a href="mailto:support@farmdirect.in" className="footer-link footer-contact-item">
                            <span className="contact-icon">📧</span> support@farmdirect.in
                        </a>
                        <a href="tel:+918800123456" className="footer-link footer-contact-item">
                            <span className="contact-icon">📞</span> +91 88001 23456
                        </a>
                        <p className="footer-contact-note">
                            {t('contactNote') || 'Mon–Sat, 9 AM – 6 PM IST'}
                        </p>
                    </div>
                </div>

                <div className="footer-bottom">
                    <p>{t('copyright')}</p>
                </div>
            </div>
        </footer>
    );
}
