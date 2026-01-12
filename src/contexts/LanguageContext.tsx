import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '@/lib/tauri-api';
import type { SupportedLanguage } from '@/i18n';

interface LanguageContextType {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => Promise<void>;
  isLoading: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const LANGUAGE_SETTING_KEY = 'language';

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<SupportedLanguage>('pl');
  const [isLoading, setIsLoading] = useState(true);
  const { i18n } = useTranslation();

  // Load language setting from database on mount
  useEffect(() => {
    const loadLanguage = async () => {
      try {
        const savedLanguage = await api.getSetting<string>(LANGUAGE_SETTING_KEY);
        const langToUse = (savedLanguage === 'en' ? 'en' : 'pl') as SupportedLanguage;

        await i18n.changeLanguage(langToUse);
        setLanguageState(langToUse);
      } catch (error) {
        console.error('Failed to load language setting:', error);
        // Fall back to Polish
        await i18n.changeLanguage('pl');
      } finally {
        setIsLoading(false);
      }
    };

    loadLanguage();
  }, [i18n]);

  const setLanguage = useCallback(async (lang: SupportedLanguage) => {
    try {
      // Update i18n
      await i18n.changeLanguage(lang);

      // Persist to database
      await api.setSetting(LANGUAGE_SETTING_KEY, lang);

      setLanguageState(lang);
    } catch (error) {
      console.error('Failed to set language:', error);
      throw error;
    }
  }, [i18n]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, isLoading }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
