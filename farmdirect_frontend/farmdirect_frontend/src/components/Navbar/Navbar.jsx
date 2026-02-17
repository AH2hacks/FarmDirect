import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import './Navbar.css';

export default function Navbar() {
    const { user, isAuthenticated, logout } = useAuth();
    const { language, changeLanguage, t, languages } = useLanguage();
    const navigate = useNavigate();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [langDropdown, setLangDropdown] = useState(false);
    const [profileDropdown, setProfileDropdown] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [notifOpen, setNotifOpen] = useState(false);
    const profileRef = useRef(null);
    const langRef = useRef(null);
    const notifRef = useRef(null);

    const currentLang = languages.find(l => l.code === language) || languages[0];

    useEffect(() => {
        function handleClickOutside(e) {
            if (profileRef.current && !profileRef.current.contains(e.target)) {
                setProfileDropdown(false);
            }
            if (langRef.current && !langRef.current.contains(e.target)) {
                setLangDropdown(false);
            }
            if (notifRef.current && !notifRef.current.contains(e.target)) {
                setNotifOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <nav className="navbar" id="main-navbar">
            <div className="navbar-container">
                <Link to="/" className="navbar-brand">
                    <span className="brand-icon">🌾</span>
                    <span className="brand-text">Farm<span className="brand-highlight">Direct</span></span>
                </Link>

                <div className={`navbar-actions ${mobileMenuOpen ? 'active' : ''}`}>
                    {/* Language Selector — now uses i18n */}
                    <div className="navbar-dropdown" ref={langRef}>
                        <button
                            className="navbar-dropdown-btn lang-btn"
                            onClick={() => setLangDropdown(!langDropdown)}
                            id="lang-selector"
                        >
                            <span className="lang-icon">🌐</span>
                            <span className="lang-text">{currentLang.nativeName}</span>
                            <span className={`dropdown-arrow ${langDropdown ? 'open' : ''}`}>▾</span>
                        </button>
                        {langDropdown && (
                            <div className="navbar-dropdown-menu">
                                {languages.map((lang) => (
                                    <button
                                        key={lang.code}
                                        className={`dropdown-item ${language === lang.code ? 'active' : ''}`}
                                        onClick={() => {
                                            changeLanguage(lang.code);
                                            setLangDropdown(false);
                                        }}
                                    >
                                        {lang.nativeName} ({lang.name})
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {isAuthenticated && (
                        <>
                            {/* Notification Bell */}
                            <div className="navbar-dropdown" ref={notifRef}>
                                <button
                                    className="navbar-icon-btn"
                                    id="notification-bell"
                                    onClick={() => setNotifOpen(!notifOpen)}
                                >
                                    <span className="bell-icon">🔔</span>
                                    {notifications.length > 0 && (
                                        <span className="notification-badge">{notifications.length}</span>
                                    )}
                                </button>
                                {notifOpen && (
                                    <div className="navbar-dropdown-menu notif-menu">
                                        <div className="notif-header">🔔 {t('notifications')}</div>
                                        {notifications.length === 0 ? (
                                            <div className="dropdown-item" style={{ color: 'var(--gray-400)', textAlign: 'center' }}>
                                                {t('noNotifications')}
                                            </div>
                                        ) : (
                                            notifications.map((n, i) => (
                                                <div key={i} className="dropdown-item notif-item">
                                                    <span className="notif-icon">{n.icon}</span>
                                                    <span>{n.text}</span>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Profile Dropdown */}
                            <div className="navbar-dropdown" ref={profileRef}>
                                <button
                                    className="navbar-dropdown-btn profile-btn"
                                    onClick={() => setProfileDropdown(!profileDropdown)}
                                    id="profile-dropdown-btn"
                                >
                                    <div className="profile-avatar">
                                        {user?.name?.charAt(0) || 'U'}
                                    </div>
                                    <span className={`dropdown-arrow ${profileDropdown ? 'open' : ''}`}>▾</span>
                                </button>
                                {profileDropdown && (
                                    <div className="navbar-dropdown-menu profile-menu">
                                        <div className="profile-header">
                                            <div className="profile-avatar-lg">{user?.name?.charAt(0) || 'U'}</div>
                                            <div>
                                                <p className="profile-name">{user?.name || 'User'}</p>
                                                <p className="profile-role">{user?.role || 'Farmer'}</p>
                                            </div>
                                        </div>
                                        <div className="dropdown-divider"></div>
                                        <Link
                                            to={user?.role === 'admin' ? '/admin' : (user?.role === 'consumer' || user?.role === 'buyer') ? '/buyer/dashboard' : '/farmer/dashboard'}
                                            className="dropdown-item"
                                            onClick={() => setProfileDropdown(false)}
                                        >
                                            📊 {t('dashboard')}
                                        </Link>
                                        <Link to="/profile" className="dropdown-item" onClick={() => setProfileDropdown(false)}>
                                            ⚙️ {t('settings')}
                                        </Link>
                                        <div className="dropdown-divider"></div>
                                        <button className="dropdown-item logout-item" onClick={handleLogout}>
                                            🚪 {t('logout')}
                                        </button>
                                    </div>
                                )}
                            </div>
                        </>
                    )}

                    {!isAuthenticated && (
                        <Link to="/login" className="navbar-login-btn" id="navbar-login">
                            {t('login')}
                        </Link>
                    )}

                    {isAuthenticated && (
                        <button className="navbar-logout-btn" onClick={handleLogout} id="navbar-logout">
                            {t('logout')}
                        </button>
                    )}
                </div>

                {/* Mobile Toggle */}
                <button
                    className={`mobile-toggle ${mobileMenuOpen ? 'active' : ''}`}
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    id="mobile-menu-toggle"
                >
                    <span></span>
                    <span></span>
                    <span></span>
                </button>
            </div>
        </nav>
    );
}
