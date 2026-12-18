import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { ArrowUpRight, RefreshCw } from 'lucide-react';
import { useText } from '../../i18n/messages';
import { usePreferences } from '../../context/PreferencesContext';
import type { Priority, TaskStatus } from '../../types/domain';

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

export function PriorityBadge({ priority }: { priority: Priority }) {
  const { t } = useText();
  const colors: Record<Priority, string> = { low: 'bg-sky-500/10 text-sky-600 dark:text-sky-400', medium: 'bg-amber-500/12 text-amber-600 dark:text-amber-400', high: 'bg-rose-500/10 text-rose-600 dark:text-rose-400' };
  return <span className={`inline-flex min-h-6 items-center gap-1.5 rounded-full px-2.5 text-[10px] font-semibold ${colors[priority]}`}><span className="size-1.5 rounded-full bg-current" />{t(priority)}</span>;
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return <div className="flex min-h-52 flex-col items-center justify-center rounded-2xl border border-dashed border-stroke px-6 py-10 text-center"><span className="mb-5 grid size-12 place-items-center rounded-full border border-brand/35 text-brand before:size-5 before:rounded-full before:border before:border-brand/60 before:content-['']" aria-hidden="true" /><h3 className="m-0 text-lg font-semibold text-content">{title}</h3><p className="mb-0 mt-2 max-w-md text-sm leading-relaxed text-muted">{body}</p>{action && <div className="mt-5">{action}</div>}</div>;
}

export function ErrorState({ message, retry }: { message?: string; retry: () => void }) {
  const { t } = useText();
  return <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-rose-500/20 bg-rose-500/[.035] px-6 py-10 text-center" role="alert"><span className="grid size-11 place-items-center rounded-full bg-rose-500/10 text-lg font-semibold text-rose-500">!</span><h2 className="mb-0 mt-4 text-xl font-semibold text-content">{t('unavailable')}</h2><p className="mb-5 mt-2 max-w-md text-sm leading-relaxed text-muted">{message || t('unavailableBody')}</p><Button onClick={retry}><RefreshCw size={16} />{t('retry')}</Button></div>;
}

export function LoadingState() {
  const { pick } = useText();
  const { theme } = usePreferences();
  return <div className="relative grid min-h-[min(720px,calc(100dvh-120px))] content-center gap-10 overflow-hidden bg-canvas px-[clamp(20px,5vw,72px)] py-14 animate-[loading-reveal_.38s_var(--ease)_.16s_both] max-[680px]:gap-8 max-[680px]:px-5" role="status" aria-live="polite">
    <div className="relative z-10 grid justify-items-center gap-3 text-center"><span className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[110px] w-[215px] -translate-x-1/2 -translate-y-[65%]" aria-hidden="true"><i className="absolute inset-0 rounded-[50%] border border-brand/25 animate-[loading-orbit_3s_var(--ease)_infinite_alternate]" /><i className="absolute inset-0 rotate-[55deg] rounded-[50%] border border-brand/25 animate-[loading-orbit_3s_var(--ease)_infinite_alternate]" /><i className="absolute inset-0 -rotate-[55deg] rounded-[50%] border border-brand/25 animate-[loading-orbit_3s_var(--ease)_infinite_alternate]" /></span><img className="w-[188px] max-w-[70vw]" src={`/assets/campus-flow-lockup-${theme}.svg`} alt="Campus Flow" /><span className="text-[13px] text-muted">{pick('Bringing your workspace into focus', 'بنجهز مساحة عملك')}</span><span className="h-[3px] w-[155px] overflow-hidden rounded-full bg-surface-raised" aria-hidden="true"><i className="block h-full w-[38%] rounded-full bg-brand animate-[loading-track_1.4s_var(--ease)_infinite_alternate]" /></span></div>
    <PageSkeleton />
  </div>;
}

export function Skeleton({ className = '' }: { className?: string }) { return <span className={`relative block overflow-hidden rounded-lg bg-stroke/35 after:absolute after:inset-0 after:translate-x-[-100%] after:bg-[linear-gradient(100deg,transparent_25%,color-mix(in_srgb,var(--white)_7%,transparent)_50%,transparent_75%)] after:animate-[skeleton-sheen_1.7s_var(--ease)_infinite] ${className}`} aria-hidden="true" />; }

export function PageSkeleton() {
  return <div className="mx-auto w-full max-w-[960px] opacity-70" aria-hidden="true"><div className="mb-7 grid max-w-[430px] gap-3"><Skeleton className="h-2.5 w-[90px]" /><Skeleton className="h-[30px] w-[70%]" /><Skeleton className="h-[13px] w-[92%]" /></div><div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">{[0, 1, 2].map(index => <div className="grid min-h-[135px] content-start gap-5 rounded-2xl border border-stroke bg-surface p-5" key={index}><Skeleton className="size-[31px] rounded-[10px]" /><Skeleton className="h-3 w-[55%]" /><Skeleton className="h-[25px] w-2/5" /></div>)}</div><div className="mt-3.5 grid min-h-[190px] content-start gap-5 rounded-2xl border border-stroke bg-surface p-5"><Skeleton className="h-3 w-[55%]" /><Skeleton className="mt-1.5 h-[104px] w-full" /></div></div>;
}

export function InlineLink({ children }: { children: ReactNode }) { return <span className="inline-flex items-center gap-2 text-xs font-semibold text-brand">{children}<ArrowUpRight size={16} /></span>; }
