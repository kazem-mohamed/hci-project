import { forwardRef, type ButtonHTMLAttributes } from 'react';
import type { ReactNode } from 'react';
import { useText } from '../../i18n/messages';
import type { TaskStatus } from '../../types/domain';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
const buttonClasses: Record<ButtonVariant, string> = {
  primary: 'border-transparent bg-brand text-white hover:bg-brand-hover',
  secondary: 'border-stroke bg-surface text-content hover:border-brand',
  ghost: 'border-transparent bg-transparent text-content hover:bg-surface-raised',
  danger: 'border-transparent bg-rose-600 text-white hover:bg-rose-700',
};

export const Button = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; loading?: boolean }>(function Button({ variant = 'secondary', loading = false, children, className = '', disabled, ...props }, ref) {
  return <button ref={ref} className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-full border px-4 text-xs font-semibold leading-tight whitespace-nowrap transition duration-200 ease-calm hover:-translate-y-0.5 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${buttonClasses[variant]} ${className}`} disabled={disabled || loading} aria-busy={loading} {...props}>{loading && <span className="inline-flex shrink-0 items-center gap-[3px] [&_i]:size-1 [&_i]:rounded-full [&_i]:bg-current [&_i]:animate-[loading-dot_1s_var(--ease)_infinite]" aria-hidden="true"><i /><i /><i /></span>}<span className="inline-flex items-center justify-center gap-2">{children}</span></button>;
});

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return <div className="flex min-h-52 flex-col items-center justify-center rounded-2xl border border-dashed border-stroke px-6 py-10 text-center"><span className="mb-5 grid size-12 place-items-center rounded-full border border-brand/35 text-brand before:size-5 before:rounded-full before:border before:border-brand/60 before:content-['']" aria-hidden="true" /><h3 className="m-0 text-lg font-semibold text-content">{title}</h3><p className="mb-0 mt-2 max-w-md text-sm leading-relaxed text-muted">{body}</p>{action && <div className="mt-5">{action}</div>}</div>;
}

export function PageIntro({ eyebrow, title, lead, action }: { eyebrow: string; title: string; lead?: string; action?: ReactNode }) {
  return <div className="mb-11 mt-3 flex items-end justify-between gap-7 max-[680px]:mb-9 max-[680px]:min-h-0 max-[680px]:flex-col max-[680px]:items-start"><div><span className="inline-block text-[11px] font-semibold uppercase tracking-[.14em] text-brand max-[680px]:tracking-normal">{eyebrow}</span><h1 className="mb-3 mt-4 max-w-[850px] text-[clamp(38px,4.25vw,65px)] font-medium leading-[1.05] tracking-[-.065em] max-[680px]:text-[clamp(39px,9vw,55px)] max-[680px]:leading-[1.15]">{title}</h1>{lead && <p className="m-0 max-w-[660px] text-[17px] leading-[1.55] text-muted max-[680px]:text-[15px]">{lead}</p>}</div>{action && <div className="flex-none pb-1">{action}</div>}</div>;
}

export function SectionHead({ title, action }: { title: string; action?: ReactNode }) {
  return <div className="mb-[18px] flex items-center justify-between gap-5"><h2 className="m-0 text-[22px] font-medium leading-tight tracking-[-.04em]">{title}</h2>{action}</div>;
}

export function StatusBadge({ status }: { status: TaskStatus }) {
  const { t } = useText();
  const styles: Record<TaskStatus, string> = { todo: 'bg-slate-500/10 text-slate-500', in_progress: 'bg-amber-500/12 text-amber-600 dark:text-amber-400', completed: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400' };
  return <span className={`inline-flex min-h-6 items-center rounded-full px-2.5 text-[10px] font-semibold ${styles[status]}`}>{status === 'todo' ? t('toDo') : status === 'in_progress' ? t('inProgress') : t('completed')}</span>;
}
