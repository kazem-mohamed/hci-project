import { useState, type FormEvent } from 'react';
import { LockKeyhole } from 'lucide-react';
import { useDemoAuth } from '../../context/DemoAuthContext';
import { useText } from '../../i18n/messages';
import { useToast } from '../../components/feedback/Toast';

export function SecurityForm() {
  const { changePassword } = useDemoAuth();
  const { pick } = useText();
  const toast = useToast();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (next.length < 8) { setMessage(pick('Use at least 8 characters.', 'استخدم ٨ أحرف على الأقل.')); return; }
    if (next !== confirm) { setMessage(pick('Passwords do not match.', 'كلمتا المرور غير متطابقتين.')); return; }
    setBusy(true); setMessage('');
    try { await changePassword(current, next); setCurrent(''); setNext(''); setConfirm(''); const success = pick('Password updated.', 'تم تحديث كلمة المرور.'); setMessage(success); toast.show({ kind: 'success', message: success }); }
    catch (cause) { const failure = cause instanceof Error && cause.message === 'credentials' ? pick('Current password is incorrect.', 'كلمة المرور الحالية غير صحيحة.') : pick('Could not update password. Try again.', 'تعذّر تحديث كلمة المرور. حاول مرة أخرى.'); setMessage(failure); toast.show({ kind: 'error', message: failure }); }
    finally { setBusy(false); }
  }
  return <section className="rounded-2xl border border-stroke bg-surface p-7 max-[680px]:p-5"><div className="mb-6 flex items-start gap-4 border-b border-stroke pb-6"><span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand/10 text-brand"><LockKeyhole size={22} /></span><div><span className="text-[10px] font-semibold tracking-[.12em] text-brand">{pick('SECURITY', 'الأمان')}</span><h2 className="mb-1 mt-2 text-xl font-medium text-content">{pick('Password', 'كلمة المرور')}</h2><p className="m-0 text-xs text-muted">{pick('Update your sign-in password.', 'حدّث كلمة مرور الدخول.')}</p></div></div><form onSubmit={submit} className="grid max-w-[850px] grid-cols-1 gap-4 md:grid-cols-3 [&_label]:grid [&_label]:gap-2 [&_label]:text-xs [&_label]:font-semibold [&_input]:h-11 [&_input]:w-full [&_input]:rounded-xl [&_input]:border [&_input]:border-stroke [&_input]:bg-canvas [&_input]:px-3.5 [&_input]:text-sm [&_input]:font-normal [&_input]:text-content [&_input]:outline-none [&_input:focus]:border-brand [&_input:focus]:ring-2 [&_input:focus]:ring-brand/15 [&_p]:col-span-full [&_p]:m-0 [&_p]:text-xs [&_p]:text-brand [&_button]:col-span-full [&_button]:w-fit" ><label>{pick('Current password', 'كلمة المرور الحالية')}<input type="password" autoComplete="current-password" value={current} onChange={event => setCurrent(event.target.value)} required /></label><label>{pick('New password', 'كلمة المرور الجديدة')}<input type="password" autoComplete="new-password" value={next} onChange={event => setNext(event.target.value)} required /></label><label>{pick('Confirm new password', 'تأكيد كلمة المرور الجديدة')}<input type="password" autoComplete="new-password" value={confirm} onChange={event => setConfirm(event.target.value)} required /></label>{message && <p role="status">{message}</p>}<button className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full border-0 bg-brand px-4 text-xs font-semibold text-white transition hover:bg-brand-hover disabled:opacity-60" type="submit" disabled={busy} aria-busy={busy}>{busy && <span className="inline-flex shrink-0 items-center gap-[3px] [&_i]:size-1 [&_i]:rounded-full [&_i]:bg-current [&_i]:animate-[loading-dot_1s_var(--ease)_infinite]" aria-hidden="true"><i /><i /><i /></span>}{pick('Update password', 'تحديث كلمة المرور')}</button></form></section>;
}
