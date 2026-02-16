import { useState } from 'react';
import Navbar from '../../components/Navbar/Navbar';
import Card from '../../components/Card/Card';
import Button from '../../components/Button/Button';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import './Profile.css';

export default function Profile() {
    const { user, updateUserProfile, firebaseUser } = useAuth();
    const { t, language, changeLanguage, languages } = useLanguage();
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        name: user?.name || '',
        phone: user?.phone || '',
        region: user?.region || '',
        address: user?.address || '',
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSave = async () => {
        setSaving(true);
        setError('');
        setSuccess('');
        try {
            await updateUserProfile(formData);
            setSuccess(t('profileUpdated'));
            setEditing(false);
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.message || t('errorLoading'));
        } finally {
            setSaving(false);
        }
    };

    const handleLanguageChange = (langCode) => {
        changeLanguage(langCode);
    };

    return (
        <div className="profile-page">
            <Navbar />
            <div className="profile-container">
                <div className="profile-header-section">
                    <div className="profile-avatar-large">
                        {user?.name?.charAt(0)?.toUpperCase() || '👤'}
                    </div>
                    <h1>{user?.name || t('settings')}</h1>
                    <p className="profile-role">{user?.role === 'farmer' ? `👨‍🌾 ${t('farmer')}` : user?.role === 'consumer' ? `🛒 ${t('buyer')}` : `🔧 ${t('adminPanel')}`}</p>
                    <p className="profile-email">{firebaseUser?.email || user?.email}</p>
                </div>

                {success && <div className="profile-success">✅ {success}</div>}
                {error && <div className="profile-error">⚠️ {error}</div>}

                {/* Personal Info */}
                <Card variant="elevated" className="profile-card">
                    <div className="profile-card-header">
                        <h2>👤 {t('personalInfo')}</h2>
                        {!editing && (
                            <Button variant="outline" size="sm" icon="✏️" onClick={() => setEditing(true)}>
                                {t('edit')}
                            </Button>
                        )}
                    </div>
                    <div className="profile-fields">
                        <div className="profile-field">
                            <label>{t('fullName')}</label>
                            {editing ? (
                                <input type="text" name="name" value={formData.name} onChange={handleChange} />
                            ) : (
                                <span>{user?.name || '—'}</span>
                            )}
                        </div>
                        <div className="profile-field">
                            <label>{t('phone')}</label>
                            {editing ? (
                                <input type="text" name="phone" value={formData.phone} onChange={handleChange} />
                            ) : (
                                <span>{user?.phone || '—'}</span>
                            )}
                        </div>
                        <div className="profile-field">
                            <label>{t('region')}</label>
                            {editing ? (
                                <input type="text" name="region" value={formData.region} onChange={handleChange} />
                            ) : (
                                <span>{user?.region || '—'}</span>
                            )}
                        </div>
                        <div className="profile-field">
                            <label>{t('address')}</label>
                            {editing ? (
                                <textarea name="address" value={formData.address} onChange={handleChange} rows="2" />
                            ) : (
                                <span>{user?.address || '—'}</span>
                            )}
                        </div>
                    </div>
                    {editing && (
                        <div className="profile-actions">
                            <Button variant="primary" onClick={handleSave} disabled={saving}>
                                {saving ? '⏳ ' + t('saving') : '💾 ' + t('save')}
                            </Button>
                            <Button variant="outline" onClick={() => { setEditing(false); setFormData({ name: user?.name || '', phone: user?.phone || '', region: user?.region || '', address: user?.address || '' }); }}>
                                {t('cancel')}
                            </Button>
                        </div>
                    )}
                </Card>

                {/* Language Preference */}
                <Card variant="elevated" className="profile-card">
                    <div className="profile-card-header">
                        <h2>🌐 {t('languagePreference')}</h2>
                    </div>
                    <div className="language-grid">
                        {languages.map(lang => (
                            <button
                                key={lang.code}
                                className={`language-option ${language === lang.code ? 'active' : ''}`}
                                onClick={() => handleLanguageChange(lang.code)}
                            >
                                <span className="lang-native">{lang.nativeName}</span>
                                <span className="lang-english">{lang.name}</span>
                            </button>
                        ))}
                    </div>
                </Card>

                {/* Account Info */}
                <Card variant="elevated" className="profile-card">
                    <div className="profile-card-header">
                        <h2>🔒 {t('accountInfo')}</h2>
                    </div>
                    <div className="profile-fields">
                        <div className="profile-field">
                            <label>{t('email')}</label>
                            <span>{firebaseUser?.email || user?.email || '—'}</span>
                        </div>
                        <div className="profile-field">
                            <label>{t('role')}</label>
                            <span className="role-badge">{user?.role || '—'}</span>
                        </div>
                        <div className="profile-field">
                            <label>{t('memberSince')}</label>
                            <span>{user?.created_at ? new Date(user.created_at).toLocaleDateString() : '—'}</span>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
}
