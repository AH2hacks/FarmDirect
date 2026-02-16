import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import Navbar from '../../components/Navbar/Navbar';
import Button from '../../components/Button/Button';
import './Login.css';

export default function Login() {
    const navigate = useNavigate();
    const { login, loginWithGoogle, error: authError, setError } = useAuth();
    const { t } = useLanguage();
    const [formData, setFormData] = useState({ email: '', password: '', role: 'farmer' });
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (errors[e.target.name]) {
            setErrors({ ...errors, [e.target.name]: '' });
        }
        if (authError) setError(null);
    };

    const validate = () => {
        const errs = {};
        if (!formData.email.trim()) errs.email = 'Email is required';
        else if (!/\S+@\S+\.\S+/.test(formData.email)) errs.email = 'Invalid email format';
        if (!formData.password) errs.password = 'Password is required';
        else if (formData.password.length < 6) errs.password = 'Password must be at least 6 characters';
        return errs;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const errs = validate();
        if (Object.keys(errs).length > 0) {
            setErrors(errs);
            return;
        }

        setIsLoading(true);
        try {
            const user = await login({
                email: formData.email,
                password: formData.password,
                role: formData.role,
            });

            // Navigate based on role from backend
            const role = user?.role || formData.role;
            if (role === 'farmer') navigate('/farmer/dashboard');
            else if (role === 'admin') navigate('/admin');
            else navigate('/buyer/dashboard');
        } catch (err) {
            // Error is set in AuthContext
            console.error('Login failed:', err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        setIsLoading(true);
        try {
            const result = await loginWithGoogle(formData.role);

            if (result.needsRegistration) {
                // User exists in Firebase but not in backend — redirect to register
                const registerPath = formData.role === 'farmer'
                    ? '/farmer/register'
                    : '/buyer/register';
                navigate(registerPath, { state: { fromGoogle: true } });
                return;
            }

            const role = result.user?.role || formData.role;
            if (role === 'farmer') navigate('/farmer/dashboard');
            else if (role === 'admin') navigate('/admin');
            else navigate('/buyer/dashboard');
        } catch (err) {
            console.error('Google login failed:', err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="login-page">
            <Navbar />
            <div className="login-wrapper">
                <div className="login-visual">
                    <div className="login-visual-content">
                        <span className="login-visual-icon">🌾</span>
                        <h2>{t('welcomeBackFD')}</h2>
                        <p>{t('loginVisualDesc')}</p>
                        <div className="login-visual-features">
                            <div className="visual-feature">📊 {t('marketInsights')}</div>
                            <div className="visual-feature">🚛 {t('logisticsTracking')}</div>
                            <div className="visual-feature">💰 {t('paymentManagement')}</div>
                        </div>
                    </div>
                </div>

                <div className="login-form-container">
                    <div className="login-form-header">
                        <h1>{t('login')}</h1>
                        <p>{t('enterCredentials')}</p>
                    </div>

                    {authError && (
                        <div className="auth-error-banner">
                            <span>⚠️</span> {authError}
                        </div>
                    )}

                    <form className="login-form" onSubmit={handleSubmit} id="login-form">
                        <div className="form-group">
                            <label htmlFor="role">{t('loginAs')}</label>
                            <div className="role-selector">
                                {['farmer', 'buyer', 'admin'].map((role) => (
                                    <button
                                        key={role}
                                        type="button"
                                        className={`role-btn ${formData.role === role ? 'active' : ''}`}
                                        onClick={() => setFormData({ ...formData, role })}
                                        disabled={isLoading}
                                    >
                                        {role === 'farmer' ? '👨‍🌾' : role === 'buyer' ? '🛒' : '🔧'}{' '}
                                        {role.charAt(0).toUpperCase() + role.slice(1)}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="email">{t('email')}</label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="you@example.com"
                                className={errors.email ? 'input-error' : ''}
                                disabled={isLoading}
                            />
                            {errors.email && <span className="error-text">{errors.email}</span>}
                        </div>

                        <div className="form-group">
                            <label htmlFor="password">{t('password')}</label>
                            <input
                                type="password"
                                id="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder={t('enterPassword')}
                                className={errors.password ? 'input-error' : ''}
                                disabled={isLoading}
                            />
                            {errors.password && <span className="error-text">{errors.password}</span>}
                        </div>

                        <div className="form-row space-between">
                            <label className="checkbox-label">
                                <input type="checkbox" /> {t('rememberMe')}
                            </label>
                            <a href="#" className="forgot-link">{t('forgotPassword')}</a>
                        </div>

                        <Button type="submit" variant="primary" size="lg" fullWidth id="login-submit" disabled={isLoading}>
                            {isLoading ? '⏳ ' + t('loggingIn') : t('login')}
                        </Button>

                        <div className="divider-row">
                            <span className="divider-line"></span>
                            <span className="divider-text">{t('or')}</span>
                            <span className="divider-line"></span>
                        </div>

                        <Button
                            type="button"
                            variant="outline"
                            size="lg"
                            fullWidth
                            onClick={handleGoogleLogin}
                            disabled={isLoading}
                            icon="🔵"
                        >
                            {t('signInWithGoogle')}
                        </Button>

                        <div className="login-signup">
                            <p>
                                {t('dontHaveAccount')}{' '}
                                <Link to="/farmer/register" className="signup-link">{t('registerAsFarmer')}</Link>
                                {' ' + t('or') + ' '}
                                <Link to="/buyer/register" className="signup-link">{t('registerAsBuyer')}</Link>
                            </p>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
