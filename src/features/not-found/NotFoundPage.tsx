import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useText } from '../../i18n/messages';

export function NotFoundPage() {
  const { t } = useText();
  return <div className="relative flex min-h-[calc(100vh-250px)] flex-col items-start justify-center"><span className="pointer-events-none absolute end-[5%] top-[10%] text-[clamp(130px,24vw,320px)] font-medium leading-[.8] tracking-[-.1em] text-stroke/30">404</span><span className="relative z-10 text-[11px] font-semibold uppercase tracking-[.14em] text-brand">{t('brand')} / {t('notFound')}</span><h1 className="relative z-10 mb-5 mt-5 text-[clamp(40px,5vw,70px)] font-medium leading-tight tracking-[-.06em]">{t('notFound')}</h1><p className="relative z-10 mb-7 mt-0 max-w-[500px] text-[17px] text-muted">{t('notFoundBody')}</p><Link className="relative z-10 inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-transparent bg-brand px-4 text-xs font-semibold text-white transition hover:bg-brand-hover" to="/">{t('goHome')}<ArrowRight size={17} /></Link></div>;
}
