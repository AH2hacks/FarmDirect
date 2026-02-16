import { createContext, useContext, useState, useCallback } from 'react';
import { getTranslations, LANGUAGES } from '../i18n/translations';

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
    const [language, setLanguage] = useState(() => {
        return localStorage.getItem('farmdirect_lang') || 'en';
    });

    const t = useCallback((key) => {
        const translations = getTranslations(language);
        return translations[key] || key;
    }, [language]);

    const changeLanguage = useCallback((langCode) => {
        setLanguage(langCode);
        localStorage.setItem('farmdirect_lang', langCode);
    }, []);

    return (
        <LanguageContext.Provider value={{ language, changeLanguage, t, languages: LANGUAGES }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
}
