import { useId, useState, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';
import { Eye, EyeOff, Search, X } from 'lucide-react';
import { useText } from '../../i18n/messages';

export type FieldState = 'default' | 'error' | 'success' | 'loading';

export function FieldFrame({ id, label, hint, error, success, required, children, className = '' }: {
  id: string; label: string; hint?: string; error?: string; success?: string; required?: boolean; children: ReactNode; state?: FieldState; className?: string;
}) {
  return <div className={`grid min-w-0 gap-2 ${className}`}>
    <label className="text-[13px] font-semibold text-content" htmlFor={id}>{label}{required && <span className="text-rose-500" aria-hidden="true"> *</span>}</label>
    {children}
    {(error || success || hint) && <p className={`m-0 text-xs leading-relaxed ${error ? 'text-rose-500' : success ? 'text-emerald-600 dark:text-emerald-400' : 'text-muted'}`} id={`${id}-message`} role={error ? 'alert' : undefined}>{error || success || hint}</p>}
  </div>;
}

export function TextField({ label, hint, error, success, state, leading, onClear, className, ...props }: InputHTMLAttributes<HTMLInputElement> & {
  label: string; hint?: string; error?: string; success?: string; state?: FieldState; leading?: ReactNode; onClear?: () => void;
}) {
  const generated = useId();
  const id = props.id || generated;
  const [visible, setVisible] = useState(false);
  const { t } = useText();
  const password = props.type === 'password';
  const search = props.type === 'search';
  return <FieldFrame id={id} label={label} hint={hint} error={error} success={success} state={state} required={props.required} className={className}>
    <div className="relative flex min-w-0 items-center">
      {(leading || search) && <span className="pointer-events-none absolute start-3.5 z-10 flex text-muted" aria-hidden="true">{leading || <Search size={17} />}</span>}
      <input {...props} id={id} type={password ? (visible ? 'text' : 'password') : props.type} className={`min-h-11 w-full rounded-xl border bg-surface px-3.5 text-sm text-content outline-none transition placeholder:text-muted/70 focus:border-brand focus:ring-2 focus:ring-brand/15 disabled:cursor-not-allowed disabled:opacity-55 ${leading || search ? 'ps-10' : ''} ${password || (search && onClear) || state === 'loading' ? 'pe-11' : ''} ${error ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/15' : success ? 'border-emerald-500' : 'border-stroke'}`} aria-invalid={Boolean(error)} aria-describedby={(error || success || hint) ? `${id}-message` : undefined} />
      {password && <button type="button" className="absolute end-2.5 inline-grid size-8 place-items-center rounded-full text-muted transition hover:bg-surface-raised hover:text-content focus-visible:outline-2 focus-visible:outline-brand" onClick={() => setVisible(value => !value)} aria-label={visible ? t('hidePassword') : t('showPassword')}>{visible ? <EyeOff size={17} /> : <Eye size={17} />}</button>}
      {search && props.value && onClear && <button type="button" className="absolute end-2.5 inline-grid size-8 place-items-center rounded-full text-muted transition hover:bg-surface-raised hover:text-content focus-visible:outline-2 focus-visible:outline-brand" onClick={onClear} aria-label={t('clearSearch')}><X size={17} /></button>}
      {state === 'loading' && <span className="absolute end-3.5 size-4 animate-spin rounded-full border-2 border-stroke border-t-brand" role="status" aria-label={t('loading')} />}
    </div>
  </FieldFrame>;
}

export function TextareaField({ label, hint, error, success, state, className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string; hint?: string; error?: string; success?: string; state?: FieldState;
}) {
  const generated = useId();
  const id = props.id || generated;
  return <FieldFrame id={id} label={label} hint={hint} error={error} success={success} state={state} required={props.required} className={className}>
    <textarea {...props} id={id} className={`min-h-28 w-full resize-y rounded-xl border bg-surface px-3.5 py-3 text-sm text-content outline-none transition placeholder:text-muted/70 focus:border-brand focus:ring-2 focus:ring-brand/15 disabled:cursor-not-allowed disabled:opacity-55 ${error ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/15' : success ? 'border-emerald-500' : 'border-stroke'}`} aria-invalid={Boolean(error)} aria-describedby={(error || success || hint) ? `${id}-message` : undefined} />
  </FieldFrame>;
}
