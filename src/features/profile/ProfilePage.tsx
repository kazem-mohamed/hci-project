import { useRef, useState, type ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BookOpen, Camera, CheckCircle2, Clock3, GraduationCap, Mail, Pencil, Settings2, Trash2, UserRound } from 'lucide-react';
import { Button, EmptyState, SectionHead } from '../../components/ui/Primitives.Profile';
import { useAppData } from '../../context/AppDataContext';
import { useText } from '../../i18n/messages';
import { dateDifference, formatDate } from '../../utils/dates';
import { courseText, profileText, taskText } from '../../utils/localized';
import { useProductPath } from '../../utils/productPath';
import { prepareAvatar, prepareCover } from '../../utils/avatar';
import { ProfileEditDialog } from './ProfileEditDialog';

const yearLabels: Record<string, string> = { 'First year': 'السنة الأولى', 'Second year': 'السنة الثانية', 'Third year': 'السنة الثالثة', 'Fourth year': 'السنة الرابعة', Graduate: 'دراسات عليا' };

export function ProfilePage() {
  const { profile, courses, tasks, updateAvatar, updateCover, busy, notify } = useAppData();
  const { t, pick, language } = useText();
  const path = useProductPath();
  const [editOpen, setEditOpen] = useState(false);
  const [avatarError, setAvatarError] = useState('');
  const [coverError, setCoverError] = useState('');
  const [photoBusy, setPhotoBusy] = useState(false);
  const [coverBusy, setCoverBusy] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const coverInput = useRef<HTMLInputElement>(null);
  const active = tasks.filter(task => task.status !== 'completed');
  const completed = tasks.length - active.length;
  const progress = tasks.length ? Math.round(completed / tasks.length * 100) : 0;
  const nextTasks = [...active].sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 3);
  const year = profile ? (language === 'ar' ? yearLabels[profile.year] || profile.year : profile.year) : '';

  async function onAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setAvatarError('');
    setPhotoBusy(true);
    try {
      const dataUrl = await prepareAvatar(file);
      try { await updateAvatar(dataUrl); notify(t('photoSaved')); } catch { /* The shared data context reports API failures. */ }
    } catch (cause) {
      if (cause instanceof Error) setAvatarError(cause.message === 'type' ? t('photoTypeError') : cause.message === 'size' ? t('photoSizeError') : t('photoImageError'));
    } finally { setPhotoBusy(false); }
  }

  async function removeAvatar() {
    setAvatarError('');
    setPhotoBusy(true);
    try { await updateAvatar(null); notify(t('photoRemoved')); } catch { /* The shared data context reports API failures. */ } finally { setPhotoBusy(false); }
  }

  async function onCoverChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setCoverError('');
    setCoverBusy(true);
    try {
      const dataUrl = await prepareCover(file);
      try { await updateCover(dataUrl); notify(t('coverSaved')); } catch { /* The shared data context reports API failures. */ }
    } catch (cause) {
      if (cause instanceof Error) setCoverError(cause.message === 'type' ? t('photoTypeError') : cause.message === 'size' ? t('photoSizeError') : t('photoImageError'));
    } finally { setCoverBusy(false); }
  }

  async function removeCover() {
    setCoverError('');
    setCoverBusy(true);
    try { await updateCover(null); notify(t('coverRemoved')); } catch { /* The shared data context reports API failures. */ } finally { setCoverBusy(false); }
  }

  if (!profile) return <EmptyState title={pick('Profile unavailable', 'الملف الشخصي غير متاح')} body={pick('Try reloading your workspace.', 'جرّب إعادة تحميل مساحة عملك.')} />;

  return <div className="grid gap-6">
    <section className="relative overflow-hidden rounded-2xl border border-stroke bg-surface" aria-label={pick('Student identity', 'هوية الطالب')}>
      <div className="relative mb-0 h-[220px] overflow-hidden border-b border-stroke bg-gradient-to-br from-brand/15 via-surface-raised to-canvas max-[680px]:h-[185px]">
        {profile.coverDataUrl ? <img className="absolute inset-0 size-full object-cover" src={profile.coverDataUrl} alt="" /> : <div className="pointer-events-none absolute -end-[105px] -top-[140px] z-0 size-[490px] [&_i]:absolute [&_i]:inset-0 [&_i]:rounded-full [&_i]:border [&_i]:border-brand/20 [&_i:nth-child(2)]:inset-[54px] [&_i:nth-child(3)]:inset-[108px] [&_i:nth-child(3)]:bg-brand/5" aria-hidden="true"><i /><i /><i /></div>}
        <div className="absolute bottom-3 end-4 flex flex-wrap gap-2 [&_button]:inline-flex [&_button]:min-h-9 [&_button]:items-center [&_button]:gap-2 [&_button]:rounded-full [&_button]:border [&_button]:border-white/20 [&_button]:bg-black/55 [&_button]:px-3 [&_button]:text-[11px] [&_button]:font-medium [&_button]:text-white [&_button]:backdrop-blur-md [&_button:hover]:bg-black/70 [&_button:disabled]:opacity-50"><input ref={coverInput} className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" onChange={onCoverChange} tabIndex={-1} aria-hidden="true" /><button type="button" onClick={() => coverInput.current?.click()} disabled={busy || coverBusy} aria-busy={coverBusy}>{coverBusy ? <span className="inline-flex shrink-0 items-center gap-[3px] [&_i]:size-1 [&_i]:rounded-full [&_i]:bg-current [&_i]:animate-[loading-dot_1s_var(--ease)_infinite]" aria-hidden="true"><i /><i /><i /></span> : <Camera size={15} />}{profile.coverDataUrl ? t('changeCover') : t('chooseCover')}</button>{profile.coverDataUrl && <button type="button" onClick={() => void removeCover()} disabled={busy || coverBusy} aria-busy={coverBusy}>{coverBusy ? <span className="inline-flex shrink-0 items-center gap-[3px] [&_i]:size-1 [&_i]:rounded-full [&_i]:bg-current [&_i]:animate-[loading-dot_1s_var(--ease)_infinite]" aria-hidden="true"><i /><i /><i /></span> : <Trash2 size={14} />}{t('removeCover')}</button>}</div>
      </div>
      <div className="flex justify-end px-6 pt-4"><Link to={path('/settings')} className="inline-flex min-h-9 items-center gap-2 rounded-full border border-stroke px-3 text-[11px] font-medium text-muted transition hover:border-brand hover:text-brand"><Settings2 size={16} />{t('settings')}<ArrowUpRight size={15} /></Link></div>
      <div className="grid grid-cols-[136px_minmax(0,1fr)_auto] items-end gap-6 px-6 pb-6 pt-1 max-[760px]:grid-cols-[100px_minmax(0,1fr)] max-[760px]:items-center max-[480px]:grid-cols-1 max-[480px]:items-start">
        <div className="grid justify-items-center gap-2.5 max-[480px]:grid-cols-[82px_1fr] max-[480px]:items-center max-[480px]:justify-items-start"><span className="grid size-[126px] place-items-center overflow-hidden rounded-[28px] border-[5px] border-surface bg-surface-raised text-muted shadow-lg max-[760px]:size-[94px] max-[480px]:size-[82px]">{profile.avatarDataUrl ? <img className="size-full object-cover" src={profile.avatarDataUrl} alt={t('profilePhoto')} /> : <UserRound size={49} strokeWidth={1.35} />}</span><input ref={fileInput} className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" onChange={onAvatarChange} tabIndex={-1} aria-hidden="true" /><button type="button" className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-surface-raised px-2.5 text-[10px] font-semibold text-content transition hover:bg-brand/10 hover:text-brand disabled:opacity-50 max-[480px]:justify-self-start" onClick={() => fileInput.current?.click()} disabled={busy || photoBusy} aria-busy={photoBusy}>{photoBusy ? <span className="inline-flex shrink-0 items-center gap-[3px] [&_i]:size-1 [&_i]:rounded-full [&_i]:bg-current [&_i]:animate-[loading-dot_1s_var(--ease)_infinite]" aria-hidden="true"><i /><i /><i /></span> : <Camera size={15} />}{profile.avatarDataUrl ? t('changePhoto') : t('choosePhoto')}</button>{profile.avatarDataUrl && <button type="button" className="inline-flex min-h-7 items-center gap-1.5 rounded-full px-2 text-[10px] text-muted transition hover:bg-rose-500/10 hover:text-rose-500 disabled:opacity-50 max-[480px]:justify-self-start" onClick={() => void removeAvatar()} disabled={busy || photoBusy} aria-busy={photoBusy}>{photoBusy ? <span className="inline-flex shrink-0 items-center gap-[3px] [&_i]:size-1 [&_i]:rounded-full [&_i]:bg-current [&_i]:animate-[loading-dot_1s_var(--ease)_infinite]" aria-hidden="true"><i /><i /><i /></span> : <Trash2 size={13} />}{t('removePhoto')}</button>}</div>
        <div className="min-w-0 self-center"><span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-2.5 py-1 text-[10px] font-semibold text-brand"><GraduationCap size={15} />{year}</span><h2 className="m-0 text-[clamp(32px,4.3vw,56px)] font-medium leading-tight tracking-[-.055em] text-content">{profileText(profile, 'name', language)}</h2><p className="mb-2 mt-1 text-sm text-muted">{profileText(profile, 'major', language)} <span aria-hidden="true">·</span> {profileText(profile, 'university', language)}</p><a href={`mailto:${profile.email}`} className="inline-flex items-center gap-2 text-xs text-muted transition hover:text-brand" dir="ltr"><Mail size={16} />{profile.email}</a></div>
        <Button type="button" variant="primary" className="max-[760px]:col-start-2 max-[480px]:col-start-auto" onClick={() => setEditOpen(true)}><Pencil size={16} />{pick('Edit profile', 'تعديل الملف')}</Button>
      </div>
      {avatarError && <p className="mx-6 mb-4 rounded-lg border border-rose-500/20 bg-rose-500/5 px-3 py-2 text-xs text-rose-500" role="alert">{avatarError}</p>}
      {coverError && <p className="mx-6 mb-4 rounded-lg border border-rose-500/20 bg-rose-500/5 px-3 py-2 text-xs text-rose-500" role="alert">{coverError}</p>}
    </section>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 [&>div]:relative [&>div]:grid [&>div]:min-h-[125px] [&>div]:content-between [&>div]:rounded-2xl [&>div]:border [&>div]:border-stroke [&>div]:bg-surface [&>div]:p-4 [&>svg]:text-brand [&>div>svg]:text-brand [&>div>span]:text-xs [&>div>span]:text-muted [&>div>strong]:text-[28px] [&>div>strong]:font-medium [&>div>strong]:leading-none [&>div>strong]:tracking-tight [&>div>strong]:text-content" aria-label={pick('Your semester in numbers', 'فصلك الدراسي بالأرقام')}>
      <div><BookOpen size={19} /><span>{t('totalCourses')}</span><strong>{courses.length.toString().padStart(2, '0')}</strong></div>
      <div><Clock3 size={19} /><span>{t('activeTasks')}</span><strong>{active.length.toString().padStart(2, '0')}</strong></div>
      <div><CheckCircle2 size={19} /><span>{t('completed')}</span><strong>{completed.toString().padStart(2, '0')}</strong></div>
      <div><span className="text-xl font-semibold text-brand">%</span><span>{pick('Completion rate', 'نسبة الإنجاز')}</span><strong>{progress}%</strong></div>
    </div>
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      <section className="rounded-2xl border border-stroke bg-surface p-6 [&_dl]:m-0 [&_dl]:mt-6 [&_dl]:grid [&_dl]:grid-cols-1 [&_dl]:gap-4 sm:[&_dl]:grid-cols-2 [&_dl>div]:border-b [&_dl>div]:border-stroke/70 [&_dl>div]:pb-3 [&_dt]:mb-1 [&_dt]:text-[11px] [&_dt]:text-muted [&_dd]:m-0 [&_dd]:break-words [&_dd]:text-sm [&_dd]:font-medium [&_dd]:text-content [&_h3]:mb-0 [&_h3]:mt-2 [&_h3]:text-xl [&_h3]:font-medium [&_h3]:tracking-tight [&_h3]:text-content [&_span.eyebrow]:text-[10px] [&_span.eyebrow]:font-semibold [&_span.eyebrow]:tracking-[.12em] [&_span.eyebrow]:text-brand"><div className="profile-card-heading"><span className="eyebrow">{pick('ACADEMIC IDENTITY', 'الهوية الدراسية')}</span><h3>{pick('Your place this semester.', 'مكانك في الفصل الدراسي.')}</h3></div><dl><div><dt>{t('university')}</dt><dd>{profileText(profile, 'university', language)}</dd></div><div><dt>{t('major')}</dt><dd>{profileText(profile, 'major', language)}</dd></div><div><dt>{t('year')}</dt><dd>{year}</dd></div><div><dt>{t('email')}</dt><dd dir="ltr">{profile.email}</dd></div></dl></section>
      <section className="rounded-2xl border border-stroke bg-surface p-6 [&_h3]:mb-0 [&_h3]:mt-2 [&_h3]:text-xl [&_h3]:font-medium [&_h3]:tracking-tight [&_h3]:text-content [&_span.eyebrow]:text-[10px] [&_span.eyebrow]:font-semibold [&_span.eyebrow]:tracking-[.12em] [&_span.eyebrow]:text-brand [&_p]:mb-5 [&_p]:mt-6 [&_p]:max-w-[520px] [&_p]:text-sm [&_p]:leading-relaxed [&_p]:text-muted [&_button]:inline-flex [&_button]:items-center [&_button]:gap-2 [&_button]:border-0 [&_button]:bg-transparent [&_button]:p-0 [&_button]:text-xs [&_button]:font-semibold [&_button]:text-brand [&_button:hover]:text-brand-hover"><div className="profile-card-heading"><span className="eyebrow">{pick('ABOUT', 'نبذة')}</span><h3>{pick('A little about you.', 'جزء من حكايتك.')}</h3></div><p>{profileText(profile, 'bio', language) || pick('Add a short introduction to make this profile yours.', 'أضف نبذة قصيرة تعبّر عنك.')}</p><button type="button" onClick={() => setEditOpen(true)}>{pick('Update your story', 'حدّث نبذتك')}<ArrowUpRight size={16} /></button></section>
    </div>
    <section className="rounded-2xl border border-stroke bg-surface p-6"><SectionHead title={pick('Current work', 'شغلك الحالي')} action={<Link to={path('/tasks')} className="inline-flex items-center gap-2 text-xs font-semibold text-brand transition hover:text-brand-hover">{t('seeAllTasks')}<ArrowUpRight size={16} /></Link>} />{nextTasks.length ? <div className="grid gap-2">{nextTasks.map(task => { const course = courses.find(item => item.id === task.courseId); return <Link to={path(`/tasks/${task.id}`)} key={task.id} className="grid grid-cols-[52px_minmax(0,1fr)_auto_16px] items-center gap-3 rounded-xl border border-transparent px-2 py-3 transition hover:border-stroke hover:bg-surface-raised max-[600px]:grid-cols-[45px_minmax(0,1fr)_16px]"><span className="grid size-11 place-content-center rounded-xl bg-brand/10 text-center text-brand [&_strong]:text-base [&_strong]:font-semibold [&_small]:text-[9px] [&_small]:uppercase"><strong>{formatDate(task.dueDate, language, { day: '2-digit' })}</strong><small>{formatDate(task.dueDate, language, { month: 'short' })}</small></span><span className="grid min-w-0 gap-1 [&_strong]:overflow-hidden [&_strong]:text-ellipsis [&_strong]:whitespace-nowrap [&_strong]:text-sm [&_strong]:font-medium [&_small]:overflow-hidden [&_small]:text-ellipsis [&_small]:whitespace-nowrap [&_small]:text-[11px] [&_small]:text-muted"><strong>{taskText(task, 'title', language)}</strong><small>{course ? `${course.code} · ${courseText(course, 'name', language)}` : ''}</small></span><span className="text-end text-[11px] text-muted max-[600px]:hidden">{dateDifference(task.dueDate) < 0 ? pick('Overdue', 'متأخرة') : formatDate(task.dueDate, language, { weekday: 'short', day: 'numeric', month: 'short' })}</span><ArrowUpRight size={16} /></Link>; })}</div> : <EmptyState title={t('noUpcoming')} body={pick('New tasks will appear here as you plan your courses.', 'ستظهر مهامك هنا عندما تبدأ التخطيط لمقرراتك.')} />}</section>
    <ProfileEditDialog open={editOpen} onClose={() => setEditOpen(false)} />
  </div>;
}
