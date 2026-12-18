import { useRef, useEffect } from 'react';
import { Modal } from './Modal';
import { Button } from '../ui/Primitives';
import { useText } from '../../i18n/messages';

export function ConfirmDialog({ open, title, body, busy, onCancel, onConfirm }: { open: boolean; title: string; body: string; busy?: boolean; onCancel: () => void; onConfirm: () => void }) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  const { t } = useText();
  useEffect(() => { if (open) cancelRef.current?.focus(); }, [open]);
  return <Modal open={open} title={title} onClose={onCancel} className="max-w-[480px]"><p className="m-0 text-sm leading-relaxed text-muted">{body}</p><div className="mt-6 flex justify-end gap-2.5 border-t border-stroke/70 pt-5"> <Button ref={cancelRef} onClick={onCancel} disabled={busy}>{t('cancel')}</Button><Button variant="danger" onClick={onConfirm} loading={busy}>{t('delete')}</Button></div></Modal>;
}
