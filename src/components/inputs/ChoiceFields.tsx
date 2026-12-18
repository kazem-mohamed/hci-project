import { useId, useRef, type ChangeEvent, type ReactNode } from 'react';
import { Check, UploadCloud, Minus, Plus } from 'lucide-react';
import { FieldFrame } from './Field';
import { useText } from '../../i18n/messages';

export function CheckboxField({ label, description, checked, onChange, disabled = false }: { label: string; description?: string; checked: boolean; onChange: (checked: boolean) => void; disabled?: boolean }) {
  const id = useId();
  return <label htmlFor={id} className={`group flex items-start gap-3 rounded-xl border border-stroke bg-surface p-4 transition ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:border-brand/50'}`}><input id={id} className="peer sr-only" type="checkbox" checked={checked} onChange={event => onChange(event.target.checked)} disabled={disabled} /><span className="mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-[5px] border border-stroke text-transparent transition peer-checked:border-brand peer-checked:bg-brand peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-brand/30"><Check size={13} /></span><span className="min-w-0"><strong className="block text-sm font-medium text-content">{label}</strong>{description && <small className="mt-1 block text-xs leading-relaxed text-muted">{description}</small>}</span></label>;
}

export function RadioGroup({ label, options, value, onChange, disabled = false }: { label: string; options: { value: string; label: string; description?: string }[]; value: string; onChange: (value: string) => void; disabled?: boolean }) {
  const name = useId();
  return <fieldset className="min-w-0 space-y-3 disabled:opacity-50" disabled={disabled}><legend className="mb-2 text-sm font-medium text-content">{label}</legend><div className="grid gap-2">{options.map(option => <label key={option.value} className="flex cursor-pointer items-start gap-3 rounded-xl border border-stroke bg-surface p-4 transition has-[:checked]:border-brand has-[:checked]:bg-brand/5 hover:border-brand/50"><input className="mt-1 size-4 accent-brand" type="radio" name={name} value={option.value} checked={value === option.value} onChange={() => onChange(option.value)} /><span><strong className="block text-sm font-medium text-content">{option.label}</strong>{option.description && <small className="mt-1 block text-xs leading-relaxed text-muted">{option.description}</small>}</span></label>)}</div></fieldset>;
}

export function SwitchField({ label, description, checked, onChange, disabled = false }: { label: string; description?: string; checked: boolean; onChange: (value: boolean) => void; disabled?: boolean }) {
  return <label className={`flex items-center justify-between gap-4 rounded-xl border border-stroke bg-surface p-4 ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}><span className="min-w-0"><strong className="block text-sm font-medium text-content">{label}</strong>{description && <small className="mt-1 block text-xs leading-relaxed text-muted">{description}</small>}</span><span className="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full bg-stroke transition-colors has-[:checked]:bg-brand"><input className="peer sr-only" type="checkbox" role="switch" checked={checked} onChange={event => onChange(event.target.checked)} disabled={disabled} /><span className="pointer-events-none absolute start-1 size-4 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-5 rtl:peer-checked:-translate-x-5" /></span></label>;
}

export function RangeField({ label, value, onChange, min = 0, max = 100, step = 1, disabled = false, hint }: { label: string; value: number; onChange: (value: number) => void; min?: number; max?: number; step?: number; disabled?: boolean; hint?: string }) {
  const id = useId();
  return <FieldFrame id={id} label={label} hint={hint}><div className="flex items-center gap-4"><input className="h-2 min-w-0 flex-1 cursor-pointer accent-brand disabled:cursor-not-allowed disabled:opacity-50" id={id} type="range" min={min} max={max} step={step} value={value} onChange={event => onChange(Number(event.target.value))} disabled={disabled} /><output className="min-w-12 rounded-lg bg-surface-raised px-2 py-1 text-center text-xs font-semibold tabular-nums text-content" htmlFor={id}>{value}</output></div></FieldFrame>;
}

export function NumberField({ label, value, onChange, min = 0, max = 100, step = 1, disabled = false, hint, error }: { label: string; value: number; onChange: (value: number) => void; min?: number; max?: number; step?: number; disabled?: boolean; hint?: string; error?: string }) {
  const id = useId();
  const { t } = useText();
  const update = (next: number) => onChange(Math.min(max, Math.max(min, next)));
  return <FieldFrame id={id} label={label} hint={hint} error={error}><div className="flex h-11 items-center overflow-hidden rounded-xl border border-stroke bg-surface focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/15"><button className="grid size-11 shrink-0 place-items-center text-muted transition hover:bg-surface-raised hover:text-content disabled:cursor-not-allowed disabled:opacity-40" type="button" onClick={() => update(value - step)} disabled={disabled || value <= min} aria-label={t('decrease')}><Minus size={16} /></button><input className="min-w-0 flex-1 border-0 bg-transparent p-0 text-center text-sm font-semibold text-content outline-none" id={id} type="number" value={value} onChange={event => update(Number(event.target.value))} min={min} max={max} step={step} disabled={disabled} aria-invalid={Boolean(error)} /><button className="grid size-11 shrink-0 place-items-center text-muted transition hover:bg-surface-raised hover:text-content disabled:cursor-not-allowed disabled:opacity-40" type="button" onClick={() => update(value + step)} disabled={disabled || value >= max} aria-label={t('increase')}><Plus size={16} /></button></div></FieldFrame>;
}

export function FileField({ label, file, onChange, hint, disabled = false, accept, error }: { label: string; file: File | null; onChange: (file: File | null) => void; hint?: string; disabled?: boolean; accept?: string; error?: string }) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const { t } = useText();
  function changed(event: ChangeEvent<HTMLInputElement>) { onChange(event.target.files?.[0] || null); }
  return <FieldFrame id={id} label={label} hint={hint} error={error}>
    <input ref={input} id={id} type="file" className="sr-only" accept={accept} onChange={changed} disabled={disabled} aria-describedby={hint || error ? `${id}-message` : undefined} />
    <button type="button" className="flex min-h-28 w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-stroke bg-surface px-4 py-5 text-sm text-muted transition hover:border-brand hover:bg-surface-raised hover:text-brand disabled:cursor-not-allowed disabled:opacity-50" onClick={() => input.current?.click()} disabled={disabled} aria-controls={id}><UploadCloud size={22} /><span>{file ? file.name : t('upload')}</span></button>
  </FieldFrame>;
}

export function InputRow({ children }: { children: ReactNode }) { return <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{children}</div>; }
