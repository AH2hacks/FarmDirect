import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import Navbar from '../../components/Navbar/Navbar';
import Button from '../../components/Button/Button';
import '../FarmerRegister/FarmerRegister.css';

export default function BuyerRegister() {
    const navigate = useNavigate();
    const location = useLocation();
    const { register, firebaseUser, error: authError, setError } = useAuth();
    const { t } = useLanguage();
    const fromGoogle = location.state?.fromGoogle || false;

    const [formData, setFormData] = useState({
        company: '',
        contactPerson: firebaseUser?.displayName || '',
        email: firebaseUser?.email || '',
        phone: '',
        businessType: '',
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
        if (!formData.company.trim()) errs.company = t('companyRequired');
        if (!formData.contactPerson.trim()) errs.contactPerson = t('contactRequired');
        if (!formData.email.trim()) errs.email = t('emailRequired');
        else if (!/\S+@\S+\.\S+/.test(formData.email)) errs.email = t('invalidEmail');
        if (!formData.phone.trim()) errs.phone = t('phoneRequired');
        else if (!/^\d{10}$/.test(formData.phone)) errs.phone = t('validPhone');
        if (!formData.businessType) errs.businessType = t('selectBusinessType');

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
                const { authAPI } = await import('../../services/api');
                await authAPI.register({
                    role: 'consumer',
                    name: formData.company,
                    phone: formData.phone,
                });

                const res = await authAPI.login();
                const user = res.data?.data?.user;
                if (user) {
                    navigate('/');
                }
            } else {
                await register({
                    email: formData.email,
                    password: formData.password,
                    role: 'consumer',
                    name: formData.company,
                    phone: formData.phone,
                });
                navigate('/');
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
                <div className="register-visual buyer-visual">
                    <div className="register-visual-content">
                        <span className="register-visual-icon">🛒</span>
                        <h2>{t('joinAsBuyer')}</h2>
                        <p>{t('joinAsBuyerDesc')}</p>
                        <ul className="register-benefits">
                            <li>✅ {t('directFarmPricing')}</li>
                            <li>✅ {t('qualityVerified')}</li>
                            <li>✅ {t('bulkOrderSupport')}</li>
                            <li>✅ {t('deliveryTracking')}</li>
                            <li>✅ {t('flexiblePayment')}</li>
                        </ul>
                    </div>
                </div>

                <div className="register-form-container">
                    <div className="register-form-header">
                        <h1>{t('buyerRegistration')}</h1>
                        <p>{fromGoogle ? t('completeProfileSourcing') : t('createBuyerAccount')}</p>
                    </div>

                    {authError && (
                        <div className="auth-error-banner">
                            <span>⚠️</span> {authError}
                        </div>
                    )}

                    <form className="register-form" onSubmit={handleSubmit} id="buyer-register-form">
                        <div className="form-group">
                            <label htmlFor="company">{t('companyName')}</label>
                            <input type="text" id="company" name="company" value={formData.company} onChange={handleChange} placeholder={t('yourCompanyName')} className={errors.company ? 'input-error' : ''} disabled={isLoading} />
                            {errors.company && <span className="error-text">{errors.company}</span>}
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="contactPerson">{t('contactPerson')}</label>
                                <input type="text" id="contactPerson" name="contactPerson" value={formData.contactPerson} onChange={handleChange} placeholder={t('fullName')} className={errors.contactPerson ? 'input-error' : ''} disabled={isLoading} />
                                {errors.contactPerson && <span className="error-text">{errors.contactPerson}</span>}
                            </div>
                            <div className="form-group">
                                <label htmlFor="email">{t('emailAddress')}</label>
                                <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} placeholder="you@company.com" className={errors.email ? 'input-error' : ''} disabled={isLoading || fromGoogle} />
                                {errors.email && <span className="error-text">{errors.email}</span>}
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="phone">{t('phone')}</label>
                                <input type="tel" id="phone" name="phone" value={formData.phone} onChange={handleChange} placeholder={t('tenDigitPhone')} className={errors.phone ? 'input-error' : ''} disabled={isLoading} />
                                {errors.phone && <span className="error-text">{errors.phone}</span>}
                            </div>
                            <div className="form-group">
                                <label htmlFor="businessType">{t('businessType')}</label>
                                <select id="businessType" name="businessType" value={formData.businessType} onChange={handleChange} className={errors.businessType ? 'input-error' : ''} disabled={isLoading}>
                                    <option value="">{t('selectType')}</option>
                                    <option value="wholesaler">{t('wholesaler')}</option>
                                    <option value="retailer">{t('retailer')}</option>
                                    <option value="exporter">{t('exporter')}</option>
                                    <option value="institutional">{t('institutional')}</option>
                                    <option value="consumer">{t('directConsumer')}</option>
                                </select>
                                {errors.businessType && <span className="error-text">{errors.businessType}</span>}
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

                        <Button type="submit" variant="primary" size="lg" fullWidth icon="🛒" id="buyer-register-submit" disabled={isLoading}>
                            {isLoading ? `⏳ ${t('creatingAccount')}` : t('createBuyerAccountBtn')}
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
