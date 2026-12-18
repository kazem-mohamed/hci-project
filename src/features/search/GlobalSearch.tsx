import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Command, Search, SlidersHorizontal } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Modal } from '../../components/feedback/Modal';
import { useAppData } from '../../context/AppDataContext';
import { useText } from '../../i18n/messages';
import { defaultSearchQuery, searchWorkspace } from '../../utils/search';
import { SearchResultRow } from './SearchResultRow';

export function GlobalSearch() {
  const { courses, tasks } = useAppData();
  const { t, language } = useText();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const results = useMemo(() => searchWorkspace(courses, tasks, { ...defaultSearchQuery, q: query }).slice(0, 6), [courses, tasks, query]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setOpen(value => !value); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => { if (open) requestAnimationFrame(() => input.current?.focus()); }, [open]);
  function goAdvanced() { setOpen(false); navigate(`/search${query ? `?q=${encodeURIComponent(query)}` : ''}`); }
  function handleKey(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') { event.preventDefault(); setActive(value => Math.min(results.length - 1, value + 1)); }
    if (event.key === 'ArrowUp') { event.preventDefault(); setActive(value => Math.max(0, value - 1)); }
    if (event.key === 'Enter') { event.preventDefault(); const result = results[active]; if (result) { setOpen(false); navigate(result.kind === 'course' ? `/courses/${result.course.id}` : `/tasks/${result.task.id}`); } else goAdvanced(); }
  }
  return <>
    <button className="mx-auto flex h-11 w-[min(34vw,430px)] min-w-[225px] items-center gap-2.5 rounded-xl border border-stroke/70 bg-surface px-1.5 py-1 text-start text-muted shadow-md transition hover:-translate-y-px hover:border-brand hover:shadow-lg hover:shadow-brand/10 max-[1250px]:w-[min(36vw,350px)] max-[740px]:mx-auto max-[740px]:size-[38px] max-[740px]:min-w-0 max-[740px]:justify-center max-[740px]:p-[3px]" type="button" onClick={() => setOpen(true)} aria-label={t('searchWorkspace')}><span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand max-[740px]:size-[30px]"><Search size={17} /></span><span className="overflow-hidden text-ellipsis whitespace-nowrap text-[13px] text-content max-[740px]:hidden">{t('searchWorkspace')}</span><span className="overflow-hidden text-ellipsis whitespace-nowrap text-[11px] max-[1250px]:hidden">{t('searchShortcut')}</span><kbd className="ms-auto inline-flex items-center gap-1 rounded-md border border-stroke px-1.5 py-1 text-[10px] text-muted max-[740px]:hidden"><Command size={12} /> K</kbd></button>
    <Modal open={open} onClose={() => setOpen(false)} title={t('searchWorkspace')} className="flex max-w-[760px] flex-col overflow-hidden pb-5 [&>div:first-child]:mb-4">
      <div className="flex min-h-[63px] items-center gap-3 rounded-xl border border-brand bg-surface-raised px-4 text-brand ring-4 ring-brand/10 [&_input]:min-w-0 [&_input]:flex-1 [&_input]:border-0 [&_input]:bg-transparent [&_input]:text-base [&_input]:text-content [&_input]:outline-none [&_input]:placeholder:text-muted [&>span]:text-xs [&>span]:text-muted"><Search size={20} /><input ref={input} type="search" value={query} onChange={event => { setQuery(event.target.value); setActive(0); }} onKeyDown={handleKey} placeholder={t('searchPlaceholder')} aria-label={t('searchWorkspace')} /><span>↵</span></div>
      <div className="mb-2.5 mt-6 flex justify-between text-[11px] font-semibold uppercase tracking-[.09em] text-muted max-[740px]:tracking-normal"><span>{query ? t('searchResults') : t('recentItems')}</span><span>{results.length}</span></div>
      <div className="grid max-h-[390px] min-h-0 shrink overflow-x-hidden overflow-y-auto gap-1.5" dir={language === 'ar' ? 'rtl' : 'ltr'}>{results.length ? results.map((result, index) => <div key={`${result.kind}-${result.kind === 'course' ? result.course.id : result.task.id}`} className={active === index ? 'rounded-xl bg-surface-raised' : ''} onMouseEnter={() => setActive(index)}><SearchResultRow result={result} onClick={() => setOpen(false)} /></div>) : <p className="p-6 text-center text-sm text-muted">{t('searchEmpty')}</p>}</div>
      <div className="mt-4 flex items-center justify-between gap-4 border-t border-stroke pt-4 text-[11px] text-muted [&_a]:inline-flex [&_a]:items-center [&_a]:gap-2 [&_a]:text-xs [&_a]:font-semibold [&_a]:text-brand [&_a:hover]:underline max-[480px]:[&>span]:hidden"><Link to={`/search${query ? `?q=${encodeURIComponent(query)}` : ''}`} onClick={() => setOpen(false)}><SlidersHorizontal size={16} />{t('advancedSearch')}<ArrowRight size={16} /></Link><span>{t('searchKeyboardHint')}</span></div>
    </Modal>
  </>;
}