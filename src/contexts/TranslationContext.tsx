import React, { createContext, useContext, useState, ReactNode } from 'react';
import { TRANSLATIONS } from '../data/translations';

interface TranslationContextType {
  t: (key: string) => string;
  language: 'en' | 'hi';
  toggleLanguage: () => void;
}

const TranslationContext = createContext<TranslationContextType | undefined>(undefined);

export const TranslationProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState<'en' | 'hi'>(() => {
    return (localStorage.getItem('appLanguage') as 'en' | 'hi') || 'en';
  });

  const toggleLanguage = () => {
    const nextLang = language === 'en' ? 'hi' : 'en';
    setLanguage(nextLang);
    localStorage.setItem('appLanguage', nextLang);
  };

  const t = (key: string): string => {
    if (language === 'hi') {
      return TRANSLATIONS[key]?.hi || TRANSLATIONS[key]?.en || key;
    }
    return TRANSLATIONS[key]?.en || key;
  };

  return (
    <TranslationContext.Provider value={{ t, language, toggleLanguage }}>
      {children}
    </TranslationContext.Provider>
  );
};

export const useTranslation = () => {
  const context = useContext(TranslationContext);
  if (!context) {
    throw new Error('useTranslation must be used within a TranslationProvider');
  }
  return context;
};
