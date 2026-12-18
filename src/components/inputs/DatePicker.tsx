import { useEffect, useId, useRef, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { FieldFrame } from './Field';
import { useText } from '../../i18n/messages';
import { formatDate } from '../../utils/dates';

const iso = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const parse = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T12:00:00`) : new Date();

export function DatePicker({ label, value, onChange, hint, error, disabled = false, required = false, allowClear = false }: {
  label: string; value: string; onChange: (value: string) => void; hint?: string; error?: string; disabled?: boolean; required?: boolean; allowClear?: boolean;
}) {
  const id = useId();
  const { t, language } = useText();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(() => parse(value));
  const [focused, setFocused] = useState(() => value || iso(new Date()));
  const locale = language === 'ar' ? 'ar-EG' : 'en-US';
  const month = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(view);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { setOpen(false); trigger.current?.focus(); } };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, [open]);
  useEffect(() => { if (open) root.current?.querySelector<HTMLButtonElement>(`[data-date="${focused}"]`)?.focus(); }, [focused, open, view]);

  function openCalendar() { if (disabled) return; const next = parse(value); setView(next); setFocused(value || iso(next)); setOpen(true); }
  function choose(next: string) { onChange(next); setFocused(next); setOpen(false); trigger.current?.focus(); }
  function moveMonth(direction: number) { setView(current => new Date(current.getFullYear(), current.getMonth() + direction, 1, 12)); }
  function moveFocus(days: number) { const next = parse(focused); next.setDate(next.getDate() + days); setFocused(iso(next)); setView(new Date(next.getFullYear(), next.getMonth(), 1, 12)); }
  function dayKey(event: React.KeyboardEvent<HTMLButtonElement>) {
    const moves: Record<string, number> = { ArrowRight: language === 'ar' ? -1 : 1, ArrowLeft: language === 'ar' ? 1 : -1, ArrowDown: 7, ArrowUp: -7 };
    if (event.key in moves) { event.preventDefault(); moveFocus(moves[event.key]); }
    const weekIndex = (parse(focused).getDay() - (language === 'ar' ? 6 : 0) + 7) % 7;
    if (event.key === 'Home') { event.preventDefault(); moveFocus(-weekIndex); }
    if (event.key === 'End') { event.preventDefault(); moveFocus(6 - weekIndex); }
  }

  const first = new Date(view.getFullYear(), view.getMonth(), 1, 12);
  const startDay = language === 'ar' ? 6 : 0;
  const blanks = (first.getDay() - startDay + 7) % 7;
  const total = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
  const weekdayNames = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(2026, 10, 1 + ((startDay + i) % 7), 12);
    return new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(day);
  });

  return <FieldFrame id={id} label={label} hint={hint} error={error} required={required}>
    <div className="relative" ref={root}>
      <button ref={trigger} id={id} type="button" className={`flex h-11 w-full items-center justify-between gap-3 rounded-xl border bg-surface px-3.5 text-start text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/20 disabled:cursor-not-allowed disabled:opacity-50 ${error ? 'border-brand ring-2 ring-brand/10' : open ? 'border-brand ring-2 ring-brand/10' : 'border-stroke hover:border-brand/50'}`} aria-haspopup="dialog" aria-expanded={open} aria-controls={`${id}-calendar`} aria-invalid={Boolean(error)} aria-describedby={hint || error ? `${id}-message` : undefined} onClick={() => open ? setOpen(false) : openCalendar()} disabled={disabled}>
        <span className={value ? 'text-content' : 'text-muted'}>{value ? formatDate(value, language) : t('selectDate')}</span><CalendarDays className="shrink-0 text-muted" size={18} aria-hidden="true" />
      </button>
      {open && <div className="absolute start-0 top-[calc(100%+8px)] z-50 w-[min(320px,calc(100vw-32px))] rounded-2xl border border-stroke bg-surface p-4 shadow-2xl shadow-black/10" id={`${id}-calendar`} role="dialog" aria-label={`${t('selectDate')} — ${month}`}>
        <div className="mb-3 flex items-center justify-between"><strong className="text-sm font-semibold text-content">{month}</strong><div className="flex gap-1"><button className="grid size-8 place-items-center rounded-lg text-muted transition hover:bg-surface-raised hover:text-content" type="button" onClick={() => moveMonth(-1)} aria-label={t('previousMonth')}><ChevronLeft className="rtl:rotate-180" size={17} /></button><button className="grid size-8 place-items-center rounded-lg text-muted transition hover:bg-surface-raised hover:text-content" type="button" onClick={() => moveMonth(1)} aria-label={t('nextMonth')}><ChevronRight className="rtl:rotate-180" size={17} /></button></div></div>
        <div className="grid grid-cols-7 gap-1 text-center" role="grid" aria-label={month}>{weekdayNames.map((day, index) => <span className="py-1.5 text-[10px] font-medium text-muted" key={index}>{day}</span>)}{Array.from({ length: blanks }, (_, index) => <span key={`blank-${index}`} />)}{Array.from({ length: total }, (_, index) => {
          const date = new Date(view.getFullYear(), view.getMonth(), index + 1, 12);
          const key = iso(date);
          return <button key={key} type="button" data-date={key} className={`grid aspect-square w-full place-items-center rounded-lg text-xs transition hover:bg-surface-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 ${key === value ? 'bg-brand font-semibold text-white hover:bg-brand' : 'text-content'} ${key === iso(new Date()) && key !== value ? 'font-semibold text-brand ring-1 ring-brand/30' : ''}`} aria-label={formatDate(key, language, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} aria-selected={key === value} tabIndex={key === focused ? 0 : -1} onKeyDown={dayKey} onClick={() => choose(key)}>{new Intl.NumberFormat(locale).format(index + 1)}</button>;
        })}</div>
        <div className="mt-3 flex justify-between border-t border-stroke pt-3"><button type="button" className="text-xs font-medium text-brand transition hover:text-brand-hover" onClick={() => choose(iso(new Date()))}>{t('today')}</button>{allowClear && value && <button type="button" className="text-xs font-medium text-muted transition hover:text-content" onClick={() => choose('')}>{t('clear')}</button>}</div>
      </div>}
    </div>
  </FieldFrame>;
}
