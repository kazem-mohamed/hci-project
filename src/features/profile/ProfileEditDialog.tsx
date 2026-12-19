import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Modal } from '../../components/feedback/Modal.Profile';
import { TextField, TextareaField } from '../../components/inputs/Field.Profile';
import { SelectField } from '../../components/inputs/SelectField.Profile';
import { Button } from '../../components/ui/Primitives.Profile';
import { useAppData } from '../../context/AppDataContext';
import { useText } from '../../i18n/messages';
import type { ProfileInput } from '../../types/domain';
import { profileText } from '../../utils/localized';
import { profileApi } from '../../api/profiles';
import { apiMessage } from '../../api/client';
import { useToast } from '../../components/feedback/Toast';

const blank: ProfileInput = { name: '', email: '', university: '', major: '', year: '', bio: '' };
const yearLabels = ['السنة الأولى', 'السنة الثانية', 'السنة الثالثة', 'السنة الرابعة', 'دراسات عليا'];

export function ProfileDetailsForm({ onSaved, onCancel }: { onSaved?: () => void; onCancel?: () => void }) {
  const { profile, updateProfile, busy, notify } = useAppData();
  const { t, pick, language } = useText();
  const toast = useToast();
  const [draft, setDraft] = useState<ProfileInput>(blank);
  const [errors, setErrors] = useState<Partial<Record<keyof ProfileInput, string>>>({});
  const [checking, setChecking] = useState(false);
  const firstField = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!profile) return;
    setDraft({ name: profileText(profile, 'name', language), email: profile.email, university: profileText(profile, 'university', language), major: profileText(profile, 'major', language), year: profile.year, bio: profileText(profile, 'bio', language) });
    setErrors({});
  }, [profile?.id, language]);

  function set<K extends keyof ProfileInput>(key: K, value: ProfileInput[K]) {
    setDraft(old => ({ ...old, [key]: value }));
    setErrors(old => ({ ...old, [key]: undefined }));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy || checking) return;
    const next: Partial<Record<keyof ProfileInput, string>> = {};
    for (const key of ['name', 'email', 'university', 'major', 'year'] as const) if (!draft[key].trim()) next[key] = t('required');
    if (draft.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email)) next.email = t('invalidEmail');
    setErrors(next);
    if (Object.keys(next).length) { requestAnimationFrame(() => firstField.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()); return; }
    setChecking(true);
    try {
      const normalized = Object.fromEntries(Object.entries(draft).map(([key, value]) => [key, value.trim()])) as ProfileInput;
      if ((await profileApi.list()).some(item => item.id !== profile?.id && item.email.toLowerCase() === normalized.email.toLowerCase())) {
        setErrors({ email: pick('This email already has an account.', 'هذا البريد مستخدم بالفعل.') });
        requestAnimationFrame(() => firstField.current?.querySelector<HTMLElement>('input[type="email"]')?.focus());
        return;
      }
      const input: ProfileInput = language === 'ar' ? { ...normalized, name: profile?.name || normalized.name, university: profile?.university || normalized.university, major: profile?.major || normalized.major, bio: profile?.bio || normalized.bio, nameAr: normalized.name, universityAr: normalized.university, majorAr: normalized.major, bioAr: normalized.bio } : normalized;
      await updateProfile(input);
      notify(t('profileSaved'));
      onSaved?.();
    } catch (cause) { toast.show({ kind: 'error', message: apiMessage(cause) }); }
    finally { setChecking(false); }
  }

  return <form className="grid gap-5" onSubmit={submit} noValidate>
      <div className="grid gap-5" ref={firstField}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2"><TextField label={t('name')} value={draft.name} onChange={event => set('name', event.target.value)} error={errors.name} required /><TextField label={t('email')} type="email" value={draft.email} onChange={event => set('email', event.target.value)} error={errors.email} required dir="ltr" /></div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2"><TextField label={t('university')} value={draft.university} onChange={event => set('university', event.target.value)} error={errors.university} required /><TextField label={t('major')} value={draft.major} onChange={event => set('major', event.target.value)} error={errors.major} required /></div>
        <SelectField label={t('year')} value={draft.year} onChange={value => set('year', value)} error={errors.year} required options={['First year', 'Second year', 'Third year', 'Fourth year', 'Graduate'].map((value, index) => ({ value, label: pick(value, yearLabels[index]) }))} />
        <TextareaField label={t('bio')} value={draft.bio} onChange={event => set('bio', event.target.value)} rows={4} />
      </div>
      <div className="mt-6 flex justify-start gap-2.5 border-t border-stroke/70 pt-5">{onCancel && <Button type="button" onClick={onCancel} disabled={busy || checking}>{t('cancel')}</Button>}<Button type="submit" variant="primary" loading={busy || checking}>{t('save')}</Button></div>
    </form>;
}

export function ProfileEditDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { pick } = useText();
  return <Modal open={open} title={pick('Edit profile', 'تعديل الملف الشخصي')} onClose={onClose}>
    <ProfileDetailsForm onSaved={onClose} onCancel={onClose} />
  </Modal>;
}
