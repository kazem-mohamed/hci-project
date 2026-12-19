import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { BookOpen, FlaskConical, LayoutDashboard, Menu, Moon, Sun, UserRound, X, ListTodo, ArrowUpRight, Search, Settings2 } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { usePreferences } from '../context/PreferencesContext';
import { useText } from '../i18n/messages';
import { ErrorState, LoadingState } from '../components/ui/Primitives';
import { AccountMenu } from '../components/ui/AccountMenu';
import { GlobalSearch } from '../features/search/GlobalSearch';

export function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const { loading, error, reload } = useAppData();
  const { language, theme, setLanguage, setTheme } = usePreferences();
  const { t } = useText();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); setMenuOpen(false); }, [pathname]);

  const nav = [
    { to: '/dashboard', label: t('dashboard'), icon: LayoutDashboard },
    { to: '/courses', label: t('courses'), icon: BookOpen },
    { to: '/tasks', label: t('tasks'), icon: ListTodo },
    { to: '/search', label: t('search'), icon: Search },
    { to: '/profile', label: t('profile'), icon: UserRound },
    { to: '/settings', label: t('settings'), icon: Settings2 },
  ];

  return <div className="grid min-h-screen grid-cols-[250px_minmax(0,1fr)] bg-canvas max-[980px]:grid-cols-1">
    {menuOpen && <button className="fixed inset-0 z-[55] border-0 bg-black/65 backdrop-blur-[2px]" type="button" onClick={() => setMenuOpen(false)} aria-label={t('closeMenu')} />}
    <aside className={`sticky top-0 z-[60] flex h-screen flex-col border-e border-stroke/50 bg-canvas px-[18px] pb-5 pt-[30px] max-[980px]:fixed max-[980px]:inset-y-0 max-[980px]:start-0 max-[980px]:w-[260px] max-[980px]:-translate-x-[110%] max-[980px]:transition-transform max-[980px]:duration-300 max-[980px]:ease-calm max-[980px]:shadow-2xl rtl:max-[980px]:translate-x-[110%] max-[980px]:[&.is-open]:translate-x-0 ${menuOpen ? 'is-open' : ''}`}>
      <div className="mb-[68px] flex items-center justify-between px-[13px]"><NavLink className="block [&_img]:h-auto [&_img]:w-[178px]" to="/" onClick={() => setMenuOpen(false)} aria-label={t('brand')}><img src={`/assets/campus-flow-lockup-${theme}.svg`} alt="Campus Flow" /></NavLink><button className="hidden size-9 place-items-center rounded-full border border-stroke text-content max-[980px]:grid" type="button" onClick={() => setMenuOpen(false)} aria-label={t('closeMenu')}><X size={19} /></button></div>
      <nav aria-label={t('navigation')}><span className="mb-[15px] block px-[15px] text-[10px] font-semibold leading-tight tracking-[.13em] text-muted max-[740px]:text-xs max-[740px]:tracking-normal">{t('workspace')}</span>{nav.map(item => <NavLink key={item.to} end={item.to === '/dashboard'} to={item.to} className={({ isActive }) => `flex min-h-[46px] items-center gap-3.5 rounded-lg px-[15px] text-sm text-muted transition duration-200 hover:translate-x-0.5 hover:bg-surface-raised hover:text-content rtl:hover:-translate-x-0.5 ${isActive ? 'bg-brand/15 text-content [&_svg]:text-brand' : ''}`} onClick={() => setMenuOpen(false)}><item.icon size={19} strokeWidth={1.75} /><span>{item.label}</span></NavLink>)}</nav>
      <div className="mt-auto"><NavLink to="/design-system" className={({ isActive }) => `flex min-h-[46px] items-center gap-3.5 rounded-lg px-[15px] text-sm text-muted transition duration-200 hover:translate-x-0.5 hover:bg-surface-raised hover:text-content rtl:hover:-translate-x-0.5 ${isActive ? 'bg-brand/15 text-content [&_svg]:text-brand' : ''}`}><FlaskConical size={18} strokeWidth={1.75} /><span>{t('inputLab')}</span></NavLink><div className="mt-[22px] flex min-h-[105px] items-center gap-3 rounded-xl border border-stroke/55 bg-surface p-4 text-xs text-muted [&_svg]:flex-none [&_svg]:text-brand"><span className="relative size-[25px] flex-none rounded-full border border-brand after:absolute after:-end-[3px] after:top-[7px] after:size-[7px] after:rounded-full after:bg-brand after:content-['']" /><span>{language === 'ar' ? 'خطوة واحدة واضحة في كل مرة.' : 'One clear next step at a time.'}</span><ArrowUpRight size={16} /></div></div>
    </aside>
    <div className="flex min-w-0 flex-col">
      <header className="sticky top-0 z-50 flex h-[76px] items-center justify-between border-b border-stroke/50 bg-canvas/90 px-[clamp(24px,3.8vw,64px)] backdrop-blur-lg max-[980px]:px-[25px] max-[740px]:h-[65px] max-[740px]:px-5">
        <div className="flex items-center gap-2.5 max-[980px]:gap-[17px]"><button className="hidden size-9 place-items-center rounded-full border border-stroke text-content max-[980px]:grid" type="button" onClick={() => setMenuOpen(true)} aria-label={t('openMenu')}><Menu size={21} /></button><img className="hidden size-7 max-[740px]:block" src={`/assets/campus-flow-mark-${theme}.svg`} alt="Campus Flow" /><span className="text-[10px] font-semibold tracking-[.13em] text-muted max-[740px]:hidden">CAMPUS FLOW <span className="mx-2 text-brand">/</span> {t('workspace')}</span></div>
        <GlobalSearch />
        <div className="flex items-center gap-2.5 max-[740px]:gap-[5px]"><button type="button" className="inline-flex h-[35px] items-center gap-2 rounded-full border border-stroke/60 px-[13px] text-xs text-content transition hover:border-brand hover:bg-surface-raised max-[740px]:h-[35px] max-[740px]:w-[46px] max-[740px]:justify-center max-[740px]:px-0" onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')} aria-label={language === 'ar' ? 'Switch to English' : 'التحويل إلى العربية'}>{language === 'ar' ? 'EN' : 'عربي'}</button><button type="button" className="inline-flex h-[35px] items-center gap-2 rounded-full border border-stroke/60 px-[13px] text-xs text-content transition hover:border-brand hover:bg-surface-raised max-[740px]:w-[35px] max-[740px]:justify-center max-[740px]:px-0" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={theme === 'dark' ? t('light') : t('dark')}>{theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}<span className="max-[740px]:hidden">{theme === 'dark' ? t('light') : t('dark')}</span></button><AccountMenu /></div>
      </header>
      <main id="main-content" className="mx-auto w-full max-w-[1540px] flex-1 px-[clamp(24px,3.8vw,64px)] pb-[100px] pt-12 max-[980px]:px-[25px] max-[740px]:px-5 max-[740px]:pb-[75px] max-[740px]:pt-[30px]">{loading ? <LoadingState /> : error ? <ErrorState message={error} retry={() => void reload()} /> : <Outlet />}</main>
      <footer className="flex justify-between gap-4 border-t border-stroke/50 px-[clamp(24px,3.8vw,64px)] py-6 text-[11px] text-muted max-[980px]:px-[25px] max-[740px]:flex-col max-[740px]:p-5"><span>© Campus Flow 2026</span><span>{language === 'ar' ? 'فصلك الدراسي في المشهد.' : 'Your semester, in view.'}</span></footer>
    </div>
  </div>;
}
