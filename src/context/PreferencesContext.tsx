import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useAppData } from './AppDataContext';
import { useToast } from '../components/feedback/Toast';
import type { Language, Theme } from '../types/domain';

interface PreferencesValue { language: Language; theme: Theme; setLanguage: (value: Language) => void; setTheme: (value: Theme) => void }
const PreferencesContext = createContext<PreferencesValue | null>(null);

const initialLanguage = (): Language => localStorage.getItem('campus-flow-language') === 'ar' ? 'ar' : 'en';
const initialTheme = (): Theme => localStorage.getItem('campus-flow-theme') === 'light' ? 'light' : 'dark';

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const { profile, updatePreferences } = useAppData();
  const toast = useToast();
  const [language, setLanguageState] = useState<Language>(initialLanguage);
  const [theme, setThemeState] = useState<Theme>(initialTheme);
  useEffect(() => {
    if (!profile) return;
    setLanguageState(profile.language);
    setThemeState(profile.theme);
    localStorage.setItem('campus-flow-language', profile.language);
    localStorage.setItem('campus-flow-theme', profile.theme);
  }, [profile?.id]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#171721' : '#f7f6fd');
  }, [language, theme]);

  function persist(nextLanguage: Language, nextTheme: Theme) {
    localStorage.setItem('campus-flow-language', nextLanguage);
    localStorage.setItem('campus-flow-theme', nextTheme);
    if (profile) void updatePreferences(nextLanguage, nextTheme).catch(() => toast.show({ kind: 'warning', message: nextLanguage === 'ar' ? 'تم حفظ التفضيل محليًا، لكن تعذّر تحديث الحساب.' : 'Saved locally, but your account could not be updated.' }));
  }

  function setLanguage(next: Language) { setLanguageState(next); persist(next, theme); }
  function setTheme(next: Theme) { setThemeState(next); persist(language, next); }

  return <PreferencesContext.Provider value={{ language, theme, setLanguage, setTheme }}>{children}</PreferencesContext.Provider>;
}

export function usePreferences(): PreferencesValue {
  const value = useContext(PreferencesContext);
  if (!value) throw new Error('PreferencesProvider is missing');
  return value;
}
