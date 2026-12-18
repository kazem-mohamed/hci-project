import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, LayoutDashboard, LogOut, Settings2, UserRound } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useDemoAuth } from '../../context/DemoAuthContext';
import { useText } from '../../i18n/messages';
import { profileText } from '../../utils/localized';

export function AccountMenu() {
  const { profile } = useAppData();
  const { account, logout } = useDemoAuth();
  const { language, pick } = useText();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const site = pathname.startsWith('/explore');
  const base = site ? '/explore' : '';

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (!open) return;
    function onPointer(event: PointerEvent) { if (!root.current?.contains(event.target as Node)) setOpen(false); }
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') { setOpen(false); trigger.current?.focus(); }
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        const items = [...(menu.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') || [])];
        if (!items.length) return;
        event.preventDefault();
        const current = items.indexOf(document.activeElement as HTMLElement);
        items[(current + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
      }
    }
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    menu.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    return () => { document.removeEventListener('pointerdown', onPointer); document.removeEventListener('keydown', onKey); };
  }, [open]);

  const name = profile && account?.id === profile.id ? profileText(profile, 'name', language) : account?.name || '';
  const avatar = profile && account?.id === profile.id ? profile.avatarDataUrl : null;
  useEffect(() => { setImageFailed(false); }, [avatar]);
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join('').toLocaleUpperCase() || 'CF';
  if (!account) return <div className={`flex items-center gap-2 ${site ? 'gap-[7px]' : ''}`}>
    <Link to="/login" className="inline-flex min-h-[37px] items-center justify-center rounded-full border border-stroke px-3.5 text-[11px] font-semibold whitespace-nowrap text-content transition hover:border-brand hover:bg-surface"><span>{pick('Sign in', 'تسجيل الدخول')}</span></Link>
    <Link to="/signup" className="inline-flex min-h-[37px] items-center justify-center rounded-full border border-brand bg-brand px-3.5 text-[11px] font-semibold whitespace-nowrap text-white transition hover:-translate-y-px hover:bg-brand-hover"><span>{pick('Create account', 'إنشاء حساب')}</span></Link>
  </div>;

  return <div className="relative z-40 flex-none" ref={root}>
    <button ref={trigger} type="button" className="flex min-h-[38px] items-center gap-2 rounded-full border border-transparent bg-transparent py-[3px] ps-1 pe-[9px] text-content transition hover:border-stroke hover:bg-surface aria-expanded:border-stroke aria-expanded:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand" aria-label={pick(`Account menu for ${name}`, `قائمة حساب ${name}`)} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(value => !value)} onKeyDown={event => { if (event.key === 'ArrowDown' && !open) { event.preventDefault(); setOpen(true); } }}>
      <span className="grid size-[31px] flex-none place-items-center overflow-hidden rounded-full bg-brand text-[10px] font-bold tracking-wide text-white">{avatar && !imageFailed ? <img className="size-full object-cover" src={avatar} alt="" onError={() => setImageFailed(true)} /> : initials}</span><span className="max-w-[125px] overflow-hidden text-ellipsis whitespace-nowrap text-[11px] font-semibold max-[740px]:hidden">{name}</span><ChevronDown size={15} className={`text-muted transition-transform duration-200 ${open ? 'rotate-180' : ''} max-[740px]:hidden`} />
    </button>
    <div ref={menu} className={`absolute end-0 top-[calc(100%+11px)] w-[260px] origin-top-right rounded-[14px] border border-stroke bg-surface p-2 shadow-[0_18px_52px_#0003] transition duration-200 ease-calm ${open ? 'visible translate-y-0 scale-100 opacity-100 pointer-events-auto' : 'invisible -translate-y-2 scale-[.98] opacity-0 pointer-events-none'}`} role="menu" aria-label={pick('Account', 'الحساب')} aria-hidden={!open}>
      <div className="flex items-center gap-3 p-2.5"><span className="grid size-[38px] flex-none place-items-center overflow-hidden rounded-full bg-brand text-[10px] font-bold text-white">{avatar && !imageFailed ? <img className="size-full object-cover" src={avatar} alt="" onError={() => setImageFailed(true)} /> : initials}</span><span className="grid min-w-0 gap-0.5"><strong className="overflow-hidden text-ellipsis whitespace-nowrap text-xs">{name}</strong><small className="overflow-hidden text-ellipsis text-[11px] text-muted" dir="ltr">{profile?.email || account.email}</small></span></div>
      <div className="my-1.5 h-px bg-stroke" />
      <Link className="flex min-h-[39px] w-full items-center gap-2.5 rounded-lg px-3 text-start text-xs font-medium text-content transition hover:bg-surface-raised hover:text-brand focus-visible:outline-0 focus-visible:bg-surface-raised" role="menuitem" tabIndex={open ? 0 : -1} to={`${base}/profile`} onClick={() => setOpen(false)}><UserRound size={17} />{pick('My profile', 'ملفي الشخصي')}</Link>
      <Link className="flex min-h-[39px] w-full items-center gap-2.5 rounded-lg px-3 text-start text-xs font-medium text-content transition hover:bg-surface-raised hover:text-brand focus-visible:outline-0 focus-visible:bg-surface-raised" role="menuitem" tabIndex={open ? 0 : -1} to="/dashboard" onClick={() => setOpen(false)}><LayoutDashboard size={17} />{pick('Dashboard', 'لوحة التحكم')}</Link>
      <Link className="flex min-h-[39px] w-full items-center gap-2.5 rounded-lg px-3 text-start text-xs font-medium text-content transition hover:bg-surface-raised hover:text-brand focus-visible:outline-0 focus-visible:bg-surface-raised" role="menuitem" tabIndex={open ? 0 : -1} to={`${base}/settings`} onClick={() => setOpen(false)}><Settings2 size={17} />{pick('Settings', 'الإعدادات')}</Link>
      <div className="my-1.5 h-px bg-stroke" />
      <button className="flex min-h-[39px] w-full items-center gap-2.5 rounded-lg border-0 bg-transparent px-3 text-start text-xs font-medium text-content transition hover:bg-surface-raised hover:text-brand focus-visible:outline-0" role="menuitem" tabIndex={open ? 0 : -1} type="button" onClick={() => { setOpen(false); logout(); navigate('/login', { replace: true }); }}><LogOut size={17} />{pick('Sign out', 'تسجيل الخروج')}</button>
    </div>
  </div>;
}
