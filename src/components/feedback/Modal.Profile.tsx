import { createPortal } from 'react-dom';
import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useText } from '../../i18n/messages';

export function Modal({ open, title, children, onClose, className = '' }: { open: boolean; title: string; children: ReactNode; onClose: () => void; className?: string }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const { t } = useText();

  useEffect(() => {
    if (!open) return;
    previousFocus.current = document.activeElement as HTMLElement;
    const frame = frameRef.current;
    const focusable = frame?.querySelector<HTMLElement>('input:not([disabled]), textarea:not([disabled]), button:not([disabled]), [tabindex="0"]');
    focusable?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (frame?.querySelector('[role="listbox"], [role="dialog"]')) return;
        event.preventDefault();
        onCloseRef.current();
      }
      if (event.key !== 'Tab' || !frame) return;
      const items = [...frame.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex="0"]')];
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; previousFocus.current?.focus(); };
  }, [open]);

  if (!open) return null;
  return createPortal(<div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/70 p-5 backdrop-blur-sm" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}><div className={`w-full max-w-[650px] max-h-[min(90vh,900px)] overflow-auto rounded-2xl border border-stroke bg-surface p-7 shadow-2xl shadow-black/50 max-[480px]:max-h-[94vh] max-[480px]:rounded-b-none max-[480px]:p-5 ${className}`} ref={frameRef} role="dialog" aria-modal="true" aria-labelledby="modal-title"><div className="mb-6 flex items-start justify-between gap-5"><div><span className="text-[10px] font-semibold uppercase tracking-[.15em] text-brand">CAMPUS FLOW / {t('workspace')}</span><h2 id="modal-title" className="mt-2 text-[clamp(24px,4vw,29px)] font-medium tracking-tight text-content">{title}</h2></div><button className="grid size-9 shrink-0 place-items-center rounded-full border border-stroke text-content transition hover:border-brand hover:bg-surface-raised" type="button" onClick={onClose} aria-label={t('cancel')}><X size={20} /></button></div>{children}</div></div>, document.getElementById('portal-root') || document.body);
}
