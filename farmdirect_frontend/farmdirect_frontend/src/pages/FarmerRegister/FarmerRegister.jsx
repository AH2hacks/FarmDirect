import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import Navbar from '../../components/Navbar/Navbar';
import Button from '../../components/Button/Button';
import './FarmerRegister.css';

export default function FarmerRegister() {
    const navigate = useNavigate();
    const location = useLocation();
    const { register, firebaseUser, error: authError, setError } = useAuth();
    const { t } = useLanguage();
    const fromGoogle = location.state?.fromGoogle || false;

    const [formData, setFormData] = useState({
        name: firebaseUser?.displayName || '',
        mobile: '',
        email: firebaseUser?.email || '',
        location: '',
        farmSize: '',
        password: '',
        confirmPassword: '',
    });
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
        if (authError) setError(null);
    };

    const validate = () => {
        const errs = {};
        if (!formData.name.trim()) errs.name = t('nameRequired');
        if (!formData.mobile.trim()) errs.mobile = t('mobileRequired');
        else if (!/^\d{10}$/.test(formData.mobile)) errs.mobile = t('validMobile');
        if (!formData.email.trim()) errs.email = t('emailRequired');
        else if (!/\S+@\S+\.\S+/.test(formData.email)) errs.email = t('invalidEmail');
        if (!formData.location.trim()) errs.location = t('locationRequired');
        if (!formData.farmSize.trim()) errs.farmSize = t('farmSizeRequired');

        // Only require password if not from Google
        if (!fromGoogle) {
            if (!formData.password) errs.password = t('passwordRequired');
            else if (formData.password.length < 6) errs.password = t('minSixChars');
            if (formData.password !== formData.confirmPassword) errs.confirmPassword = t('passwordsMismatch');
        }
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
            if (fromGoogle) {
                // Already authenticated with Firebase via Google — just register in backend
                const { authAPI } = await import('../../services/api');
                await authAPI.register({
                    role: 'farmer',
                    name: formData.name,
                    phone: formData.mobile,
                    region: formData.location,
                    address: formData.location,
                });

                // Reload profile
                const res = await authAPI.login();
                const user = res.data?.data?.user;
                if (user) {
                    navigate('/farmer/dashboard');
                }
            } else {
                // Full registration: Firebase + Backend
                await register({
                    email: formData.email,
                    password: formData.password,
                    role: 'farmer',
                    name: formData.name,
                    phone: formData.mobile,
                    region: formData.location,
                    address: formData.location,
                });
                navigate('/farmer/dashboard');
            }
        } catch (err) {
            console.error('Registration failed:', err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="register-page">
            <Navbar />
            <div className="register-wrapper">
                <div className="register-visual farmer-visual">
                    <div className="register-visual-content">
                        <span className="register-visual-icon">👨‍🌾</span>
                        <h2>{t('joinAsFarmer')}</h2>
                        <p>{t('joinAsFarmerDesc')}</p>
                        <ul className="register-benefits">
                            <li>✅ {t('freeRegistration')}</li>
                            <li>✅ {t('aiPricingRec')}</li>
                            <li>✅ {t('directBuyerConn')}</li>
                            <li>✅ {t('logisticsSupport')}</li>
                            <li>✅ {t('securePayments')}</li>
                        </ul>
                    </div>
                </div>

                <div className="register-form-container">
                    <div className="register-form-header">
                        <h1>{t('farmerRegistration')}</h1>
                        <p>{fromGoogle ? t('completeProfileSelling') : t('createFarmerAccount')}</p>
                    </div>

                    {authError && (
                        <div className="auth-error-banner">
                            <span>⚠️</span> {authError}
                        </div>
                    )}

                    <form className="register-form" onSubmit={handleSubmit} id="farmer-register-form">
                        <div className="form-group">
                            <label htmlFor="name">{t('fullName')}</label>
                            <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} placeholder={t('enterFullName')} className={errors.name ? 'input-error' : ''} disabled={isLoading} />
                            {errors.name && <span className="error-text">{errors.name}</span>}
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="mobile">{t('mobileNumber')}</label>
                                <input type="tel" id="mobile" name="mobile" value={formData.mobile} onChange={handleChange} placeholder={t('tenDigitMobile')} className={errors.mobile ? 'input-error' : ''} disabled={isLoading} />
                                {errors.mobile && <span className="error-text">{errors.mobile}</span>}
                            </div>
                            <div className="form-group">
                                <label htmlFor="email">{t('emailAddress')}</label>
                                <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} placeholder="you@example.com" className={errors.email ? 'input-error' : ''} disabled={isLoading || fromGoogle} />
                                {errors.email && <span className="error-text">{errors.email}</span>}
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="location">{t('location')}</label>
                                <input type="text" id="location" name="location" value={formData.location} onChange={handleChange} placeholder={t('villagePlaceholder')} className={errors.location ? 'input-error' : ''} disabled={isLoading} />
                                {errors.location && <span className="error-text">{errors.location}</span>}
                            </div>
                            <div className="form-group">
                                <label htmlFor="farmSize">{t('farmSize')}</label>
                                <input type="text" id="farmSize" name="farmSize" value={formData.farmSize} onChange={handleChange} placeholder={t('farmSizePlaceholder')} className={errors.farmSize ? 'input-error' : ''} disabled={isLoading} />
                                {errors.farmSize && <span className="error-text">{errors.farmSize}</span>}
                            </div>
                        </div>

                        {!fromGoogle && (
                            <div className="form-row">
                                <div className="form-group">
                                    <label htmlFor="password">{t('password')}</label>
                                    <input type="password" id="password" name="password" value={formData.password} onChange={handleChange} placeholder={t('minSixChars')} className={errors.password ? 'input-error' : ''} disabled={isLoading} />
                                    {errors.password && <span className="error-text">{errors.password}</span>}
                                </div>
                                <div className="form-group">
                                    <label htmlFor="confirmPassword">{t('confirmPassword')}</label>
                                    <input type="password" id="confirmPassword" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} placeholder={t('reEnterPassword')} className={errors.confirmPassword ? 'input-error' : ''} disabled={isLoading} />
                                    {errors.confirmPassword && <span className="error-text">{errors.confirmPassword}</span>}
                                </div>
                            </div>
                        )}

                        <div className="form-group">
                            <label className="checkbox-label">
                                <input type="checkbox" required /> {t('agreeToTerms')} <a href="#" className="signup-link">{t('termsOfService')}</a> {t('and')} <a href="#" className="signup-link">{t('privacyPolicy')}</a>
                            </label>
                        </div>

                        <Button type="submit" variant="primary" size="lg" fullWidth icon="🌱" id="farmer-register-submit" disabled={isLoading}>
                            {isLoading ? `⏳ ${t('creatingAccount')}` : t('createFarmerAccountBtn')}
                        </Button>

                        <div className="login-signup">
                            <p>{t('alreadyHaveAccount')} <Link to="/login" className="signup-link">{t('loginHere')}</Link></p>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
