import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, X } from 'lucide-react';
import { FieldFrame } from './Field';
import { useText } from '../../i18n/messages';

export interface SelectOption { value: string; label: string; disabled?: boolean }

export function SelectField({ label, options, value, onChange, placeholder, hint, error, success, disabled = false, required = false, className = '' }: {
  label: string; options: SelectOption[]; value: string; onChange: (value: string) => void; placeholder?: string; hint?: string; error?: string; success?: string; disabled?: boolean; required?: boolean; className?: string;
}) {
  const id = useId();
  const listId = `${id}-list`;
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const { t } = useText();
  const selected = options.find(option => option.value === value);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);

  function openList() {
    if (disabled) return;
    setActive(Math.max(0, options.findIndex(option => option.value === value)));
    setOpen(true);
  }
  function choose(option: SelectOption) { if (option.disabled) return; onChange(option.value); setOpen(false); trigger.current?.focus(); }
  function move(direction: 1 | -1) {
    if (!options.length) return;
    let next = active;
    for (let i = 0; i < options.length; i++) { next = (next + direction + options.length) % options.length; if (!options[next].disabled) break; }
    setActive(next);
  }
  function keyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'Escape') { if (open) event.stopPropagation(); setOpen(false); return; }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); if (!open) openList(); else move(event.key === 'ArrowDown' ? 1 : -1); }
    if ((event.key === 'Enter' || event.key === ' ') && open) { event.preventDefault(); if (options[active]) choose(options[active]); }
    if (event.key === 'Home' && open) { event.preventDefault(); setActive(0); }
    if (event.key === 'End' && open) { event.preventDefault(); setActive(options.length - 1); }
  }

  return <FieldFrame id={id} label={label} hint={hint} error={error} success={success} required={required} className={className}>
    <div className="relative min-w-0" ref={root}>
      <button ref={trigger} id={id} type="button" className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border bg-surface px-3.5 text-start text-sm text-content outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15 disabled:cursor-not-allowed disabled:opacity-55 ${error ? 'border-rose-500' : 'border-stroke'} ${open ? 'border-brand ring-2 ring-brand/15' : ''}`} role="combobox" aria-expanded={open} aria-controls={listId} aria-haspopup="listbox" aria-activedescendant={open && options[active] ? `${id}-option-${active}` : undefined} aria-invalid={Boolean(error)} aria-describedby={(hint || error || success) ? `${id}-message` : undefined} onClick={() => open ? setOpen(false) : openList()} onKeyDown={keyDown} disabled={disabled}>
        <span>{selected?.label || placeholder || t('selectOption')}</span><ChevronDown size={18} aria-hidden="true" />
      </button>
      {open && <div id={listId} className="absolute inset-x-0 top-[calc(100%+8px)] z-40 max-h-64 overflow-y-auto rounded-xl border border-stroke bg-surface p-1.5 shadow-2xl shadow-black/15" role="listbox" aria-label={label}>{options.length ? options.map((option, index) => <button key={option.value} id={`${id}-option-${index}`} type="button" role="option" aria-selected={value === option.value} aria-disabled={option.disabled} className={`flex min-h-10 w-full items-center justify-between gap-3 rounded-lg px-3 text-start text-sm text-content transition hover:bg-surface-raised disabled:cursor-not-allowed disabled:opacity-45 ${active === index ? 'bg-surface-raised' : ''}`} onMouseEnter={() => setActive(index)} onClick={() => choose(option)} disabled={option.disabled}><span>{option.label}</span>{value === option.value && <Check size={16} />}</button>) : <p className="m-0 px-3 py-2.5 text-sm text-muted">{t('noOptions')}</p>}</div>}
    </div>
  </FieldFrame>;
}

export function MultiSelectField({ label, options, value, onChange, placeholder, hint, disabled = false, error }: {
  label: string; options: SelectOption[]; value: string[]; onChange: (value: string[]) => void; placeholder?: string; hint?: string; disabled?: boolean; error?: string;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const { t } = useText();
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);
  function toggle(option: SelectOption) { if (option.disabled) return; onChange(value.includes(option.value) ? value.filter(item => item !== option.value) : [...value, option.value]); trigger.current?.focus(); }
  function keyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'Escape') { if (open) event.stopPropagation(); setOpen(false); return; }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); setOpen(true); setActive(index => (index + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length); }
    if ((event.key === 'Enter' || event.key === ' ') && open && options[active]) { event.preventDefault(); toggle(options[active]); }
  }
  return <FieldFrame id={id} label={label} hint={hint} error={error}>
    <div className="relative min-w-0" ref={root}>
      <button ref={trigger} id={id} type="button" className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border border-stroke bg-surface px-3.5 text-start text-sm text-content outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15 disabled:cursor-not-allowed disabled:opacity-55 ${open ? 'border-brand ring-2 ring-brand/15' : ''}`} role="combobox" aria-expanded={open} aria-controls={`${id}-list`} aria-haspopup="listbox" aria-activedescendant={open && options[active] ? `${id}-option-${active}` : undefined} aria-invalid={Boolean(error)} onClick={() => setOpen(state => !state)} onKeyDown={keyDown} disabled={disabled}>
        <span className={`flex flex-1 flex-wrap gap-1.5 ${value.length ? '' : 'text-muted'}`}>{value.length ? value.map(item => <span className="rounded-full bg-brand/10 px-2.5 py-1 text-xs font-medium text-brand" key={item}>{options.find(option => option.value === item)?.label || item}</span>) : placeholder || t('selectOption')}</span><ChevronDown size={18} aria-hidden="true" />
      </button>
      {open && <div id={`${id}-list`} className="absolute inset-x-0 top-[calc(100%+8px)] z-40 max-h-64 overflow-y-auto rounded-xl border border-stroke bg-surface p-1.5 shadow-2xl shadow-black/15" role="listbox" aria-multiselectable="true" aria-label={label}>{options.map((option, index) => <button key={option.value} id={`${id}-option-${index}`} type="button" role="option" aria-selected={value.includes(option.value)} className={`flex min-h-10 w-full items-center justify-between gap-3 rounded-lg px-3 text-start text-sm text-content transition hover:bg-surface-raised disabled:cursor-not-allowed disabled:opacity-45 ${active === index ? 'bg-surface-raised' : ''}`} onMouseEnter={() => setActive(index)} onClick={() => toggle(option)} disabled={option.disabled}><span>{option.label}</span>{value.includes(option.value) && <Check size={16} />}</button>)}</div>}
      {value.length > 0 && <button type="button" className="absolute end-10 inline-grid size-7 place-items-center rounded-full text-muted hover:bg-surface-raised hover:text-content disabled:opacity-50" onClick={() => onChange([])} aria-label={t('clear')} disabled={disabled}><X size={15} /></button>}
    </div>
  </FieldFrame>;
}
