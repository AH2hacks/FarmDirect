import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar/Navbar';
import Button from '../../components/Button/Button';
import { useLanguage } from '../../context/LanguageContext';
import './NotFound.css';

export default function NotFound() {
    const { t } = useLanguage();

    return (
        <div className="not-found-page">
            <Navbar />
            <div className="not-found-content">
                <div className="not-found-icon">🌾</div>
                <h1 className="not-found-title">404</h1>
                <h2 className="not-found-subtitle">{t('pageNotFound')}</h2>
                <p className="not-found-text">
                    {t('pageNotFoundText')}
                </p>
                <div className="not-found-actions">
                    <Link to="/">
                        <Button variant="primary" size="lg" icon="🏠">{t('backToHome')}</Button>
                    </Link>
                    <Link to="/login">
                        <Button variant="outline" size="lg" icon="🔑">{t('login')}</Button>
                    </Link>
                </div>
                <div className="not-found-links">
                    <p>{t('quickLinks')}</p>
                    <div className="quick-links">
                        <Link to="/farmer/register">🌱 {t('registerAsFarmer')}</Link>
                        <Link to="/buyer/register">🛒 {t('registerAsBuyer')}</Link>
                        <Link to="/login">🔑 {t('login')}</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
