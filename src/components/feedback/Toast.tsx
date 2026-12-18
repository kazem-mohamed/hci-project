import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AlertTriangle, Check, Info, LoaderCircle, X, XCircle } from 'lucide-react';

export type ToastKind = 'success' | 'error' | 'warning' | 'info' | 'loading';
type Notice = { id: number; kind: ToastKind; message: string; duration: number | null };
type ToastInput = { kind: ToastKind; message: string; duration?: number | null };
type ToastApi = {
  show: (input: ToastInput) => number;
  update: (id: number, input: Partial<ToastInput>) => void;
  dismiss: (id: number) => void;
};

const ToastContext = createContext<ToastApi | null>(null);
const durationFor = (kind: ToastKind) => kind === 'loading' ? null : kind === 'error' ? 6500 : kind === 'warning' ? 5600 : 4200;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [notices, setNotices] = useState<Notice[]>([]);
  const noticesRef = useRef<Notice[]>([]);
  const nextId = useRef(0);
  const show = useCallback((input: ToastInput) => {
    const duplicate = input.kind === 'loading' ? undefined : noticesRef.current.find(item => item.kind === input.kind && item.message === input.message);
    if (duplicate) return duplicate.id;
    const id = ++nextId.current;
    const next = [...noticesRef.current, { id, kind: input.kind, message: input.message, duration: input.duration === undefined ? durationFor(input.kind) : input.duration }].slice(-4);
    noticesRef.current = next;
    setNotices(next);
    return id;
  }, []);
  const update = useCallback((id: number, input: Partial<ToastInput>) => {
    setNotices(current => {
      const next = current.map(item => item.id === id ? {
      ...item,
      ...input,
      duration: input.duration === undefined && input.kind ? durationFor(input.kind) : input.duration === undefined ? item.duration : input.duration,
      } : item);
      noticesRef.current = next;
      return next;
    });
  }, []);
  const dismiss = useCallback((id: number) => setNotices(current => {
    const next = current.filter(item => item.id !== id);
    noticesRef.current = next;
    return next;
  }), []);
  const api = useMemo(() => ({ show, update, dismiss }), [show, update, dismiss]);
  return <ToastContext.Provider value={api}>{children}<ToastViewport notices={notices} dismiss={dismiss} /></ToastContext.Provider>;
}

export function useToast() {
  const value = useContext(ToastContext);
  if (!value) throw new Error('ToastProvider is missing');
  return value;
}

const icons = { success: Check, error: XCircle, warning: AlertTriangle, info: Info, loading: LoaderCircle };
const toastStyles: Record<ToastKind, string> = {
  success: 'border-emerald-500/35 [--toast-accent:#54b883]',
  error: 'border-rose-400/35 [--toast-accent:#e77c83]',
  warning: 'border-amber-400/35 [--toast-accent:#e7b465]',
  info: 'border-brand/35 [--toast-accent:var(--action)]',
  loading: 'border-brand/35 [--toast-accent:var(--action)]',
};

function ToastItem({ notice, dismiss }: { notice: Notice; dismiss: (id: number) => void }) {
  useEffect(() => {
    if (notice.duration === null) return;
    const timer = window.setTimeout(() => dismiss(notice.id), notice.duration);
    return () => window.clearTimeout(timer);
  }, [notice.id, notice.kind, notice.message, notice.duration, dismiss]);
  const Icon = icons[notice.kind];
  return <div className={`pointer-events-auto relative flex min-h-[62px] w-full items-center gap-3 overflow-hidden rounded-2xl border bg-surface px-3 py-3 pb-3.5 text-xs leading-relaxed text-content shadow-2xl shadow-black/20 animate-[toast-enter_.34s_var(--ease)_both] max-[480px]:min-h-[58px] ${toastStyles[notice.kind]}`} role={notice.kind === 'error' || notice.kind === 'warning' ? 'alert' : 'status'}>
    <span className="grid size-[34px] shrink-0 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--toast-accent)_14%,transparent)] text-[var(--toast-accent)]"><Icon className={notice.kind === 'loading' ? 'animate-spin' : ''} size={18} strokeWidth={1.8} /></span>
    <span className="min-w-0 flex-1 break-words font-semibold">{notice.message}</span>
    <button className="grid size-8 shrink-0 place-items-center rounded-full text-muted transition hover:bg-surface-raised hover:text-content focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40" type="button" onClick={() => dismiss(notice.id)} aria-label={document.documentElement.lang === 'ar' ? 'إغلاق الإشعار' : 'Dismiss notification'}><X size={16} /></button>
    {notice.duration !== null && <span className="absolute inset-x-0 bottom-0 h-0.5 origin-left rtl:origin-right bg-[var(--toast-accent)] animate-[toast-time_linear_forwards]" style={{ animationDuration: `${notice.duration}ms` }} />}
  </div>;
}

function ToastViewport({ notices, dismiss }: { notices: Notice[]; dismiss: (id: number) => void }) {
  return <div className="pointer-events-none fixed bottom-5 end-5 z-[1200] grid w-[min(380px,calc(100vw-24px))] gap-2.5 max-[480px]:inset-x-3 max-[480px]:bottom-3 max-[480px]:w-auto" aria-live="polite" aria-relevant="additions removals">{notices.map(notice => <ToastItem key={notice.id} notice={notice} dismiss={dismiss} />)}</div>
}
