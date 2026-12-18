import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { usePreferences } from '../context/PreferencesContext';
import { useText } from '../i18n/messages';
import { ErrorState, LoadingState } from '../components/ui/Primitives';
import { AccountMenu } from '../components/ui/AccountMenu';
import { useDemoAuth } from '../context/DemoAuthContext';

export function SiteShell() {
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); setMenuOpen(false); }, [pathname]);
  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: PointerEvent) => { if (!headerRef.current?.contains(event.target as Node)) setMenuOpen(false); };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setMenuOpen(false); menuButtonRef.current?.focus(); }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => { document.removeEventListener('pointerdown', onPointerDown); document.removeEventListener('keydown', onKeyDown); };
  }, [menuOpen]);
  const { loading, error, reload } = useAppData();
  const { language, theme, setLanguage, setTheme } = usePreferences();
  const { t, pick } = useText();
  const { account } = useDemoAuth();
  const nav = [
    { to: '/explore/courses', label: t('courses') },
    { to: '/explore/tasks', label: t('tasks') },
    { to: '/explore/search', label: t('search') },
    ...(account ? [{ to: '/explore/profile', label: t('profile') }, { to: '/explore/settings', label: t('settings') }] : []),
  ];
  return <div className="website min-h-screen flex flex-col overflow-x-hidden bg-canvas text-content">
    <header ref={headerRef} className="website-header !sticky top-0 !bg-[color-mix(in_srgb,var(--bg)_92%,transparent)] backdrop-blur-[20px]"><Link className="website-logo" to="/" aria-label={t('brand')}><img src={`/assets/campus-flow-lockup-${theme}.svg`} alt="Campus Flow" /></Link><nav id="website-navigation" className={menuOpen ? 'is-open' : ''} aria-label={t('navigation')}>{<><Link to="/" onClick={() => setMenuOpen(false)}>{pick('Home', 'الرئيسية')}</Link>{nav.map(item => <NavLink key={item.to} to={item.to} className={({ isActive }) => isActive ? 'is-active !text-brand' : ''} onClick={() => setMenuOpen(false)}>{item.label}</NavLink>)}</>}<div className="website-nav-account"><AccountMenu /></div></nav><div className="website-header-actions"><button type="button" className="website-icon-button" onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')} aria-label={language === 'ar' ? 'Switch to English' : 'التحويل إلى العربية'}>{language === 'ar' ? 'EN' : 'عربي'}</button><button type="button" className="website-icon-button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={theme === 'dark' ? t('light') : t('dark')}>{theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}</button><div className="website-header-account"><AccountMenu /></div><button ref={menuButtonRef} type="button" className="website-menu-button" onClick={() => setMenuOpen(value => !value)} aria-controls="website-navigation" aria-expanded={menuOpen} aria-label={menuOpen ? t('closeMenu') : t('openMenu')}>{menuOpen ? <X size={22} /> : <Menu size={22} />}</button></div></header>
    <main className="site-page-main mx-auto w-full max-w-[1376px] flex-1 px-5 pb-20 pt-8 sm:px-6 sm:pb-24 md:px-6 md:pt-12 lg:px-8" id="main-content">{loading ? <LoadingState /> : error ? <ErrorState message={error} retry={() => void reload()} /> : <Outlet />}</main>
    <footer className="border-t border-stroke bg-canvas px-5 pb-7 pt-16 text-content sm:px-6 md:px-8 md:pt-20">
      <div className="mx-auto grid max-w-[1312px] grid-cols-2 gap-x-8 gap-y-10 pb-14 sm:gap-x-12 md:grid-cols-[2.5fr_1fr_1fr] md:gap-10 md:pb-20">
        <div className="col-span-2 md:col-span-1"><img className="w-40 md:w-44" src={`/assets/campus-flow-lockup-${theme}.svg`} alt="Campus Flow" /><p className="mt-4 max-w-xs text-sm text-muted">{pick('A practical space for university work.', 'مساحة عملية لشغل الجامعة.')}</p></div>
        <div className="flex flex-col items-start gap-3.5"><strong className="mb-1 text-xs">{pick('Explore', 'اكتشف')}</strong><Link className="text-sm text-muted transition-colors hover:text-brand" to="/">{pick('Home', 'الرئيسية')}</Link><Link className="text-sm text-muted transition-colors hover:text-brand" to="/explore/courses">{t('courses')}</Link><Link className="text-sm text-muted transition-colors hover:text-brand" to="/explore/tasks">{t('tasks')}</Link><Link className="text-sm text-muted transition-colors hover:text-brand" to="/explore/search">{t('search')}</Link></div>
        <div className="flex flex-col items-start gap-3.5"><strong className="mb-1 text-xs">{pick('Workspace', 'مساحة العمل')}</strong><Link className="text-sm text-muted transition-colors hover:text-brand" to="/dashboard">{t('dashboard')}</Link><Link className="text-sm text-muted transition-colors hover:text-brand" to="/explore/profile">{t('profile')}</Link><Link className="text-sm text-muted transition-colors hover:text-brand" to="/explore/settings">{t('settings')}</Link><Link className="text-sm text-muted transition-colors hover:text-brand" to="/design-system">{t('inputLab')}</Link></div>
      </div>
      <div className="mx-auto flex max-w-[1312px] flex-col gap-3 border-t border-stroke pt-5 text-[11px] text-muted sm:flex-row sm:justify-between"><span>© Campus Flow 2026</span><span>{pick('Your semester, in view.', 'فصلك الدراسي في المشهد.')}</span></div>
    </footer>
  </div>;
}
