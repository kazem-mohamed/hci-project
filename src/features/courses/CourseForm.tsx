import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Modal } from '../../components/feedback/Modal';
import { TextField, TextareaField } from '../../components/inputs/Field';
import { Button } from '../../components/ui/Primitives';
import { useAppData } from '../../context/AppDataContext';
import { useText } from '../../i18n/messages';
import type { Course, CourseInput } from '../../types/domain';
import { courseText } from '../../utils/localized';

const blank: CourseInput = { name: '', code: '', instructor: '', description: '' };

export function CourseForm({ open, course, onClose }: { open: boolean; course?: Course; onClose: () => void }) {
  const { courses, createCourse, updateCourse, busy, notify } = useAppData();
  const { t, language } = useText();
  const firstField = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState<CourseInput>(blank);
  const [errors, setErrors] = useState<Partial<Record<keyof CourseInput, string>>>({});

  useEffect(() => { if (open) { setDraft(course ? { name: courseText(course, 'name', language), code: course.code, instructor: courseText(course, 'instructor', language), description: courseText(course, 'description', language) } : blank); setErrors({}); requestAnimationFrame(() => firstField.current?.querySelector('input')?.focus()); } }, [open, course, language]);
  function set<K extends keyof CourseInput>(key: K, value: CourseInput[K]) { setDraft(old => ({ ...old, [key]: value })); setErrors(old => ({ ...old, [key]: undefined })); }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const next: Partial<Record<keyof CourseInput, string>> = {};
    for (const key of ['name', 'code', 'instructor', 'description'] as const) if (!draft[key].trim()) next[key] = t('required');
    if (draft.code.trim() && courses.some(item => item.id !== course?.id && item.code.toLowerCase() === draft.code.trim().toLowerCase())) next.code = t('duplicateCode');
    setErrors(next);
    if (Object.keys(next).length) { requestAnimationFrame(() => firstField.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()); return; }
    try {
      const normalized = Object.fromEntries(Object.entries(draft).map(([key, value]) => [key, value.trim()])) as CourseInput;
      const input: CourseInput = language === 'ar' ? { ...normalized, name: course?.name || normalized.name, instructor: course?.instructor || normalized.instructor, description: course?.description || normalized.description, nameAr: normalized.name, instructorAr: normalized.instructor, descriptionAr: normalized.description } : normalized;
      if (course) await updateCourse(course.id, input); else await createCourse(input);
      notify(course ? t('courseUpdated') : t('courseCreated'));
      onClose();
    } catch { /* Context shows the API error. */ }
  }
  return <Modal open={open} title={course ? t('editCourse') : t('addCourse')} onClose={onClose}><form className="grid gap-5" onSubmit={submit} noValidate>
    <div ref={firstField} className="grid gap-5"><TextField label={t('courseName')} value={draft.name} onChange={event => set('name', event.target.value)} error={errors.name} required autoComplete="off" placeholder="Human-Computer Interaction" /><TextField label={t('courseCode')} value={draft.code} onChange={event => set('code', event.target.value)} error={errors.code} required placeholder="HCI 301" dir="ltr" /><TextField label={t('instructor')} value={draft.instructor} onChange={event => set('instructor', event.target.value)} error={errors.instructor} required placeholder="Dr. Salma Farouk" /><TextareaField label={t('description')} value={draft.description} onChange={event => set('description', event.target.value)} error={errors.description} required rows={4} placeholder={t('description')} /></div>
    <div className="mt-6 flex justify-end gap-2.5 border-t border-stroke/70 pt-5"><Button type="button" onClick={onClose}>{t('cancel')}</Button><Button type="submit" variant="primary" loading={busy}>{t('save')}</Button></div>
  </form></Modal>;
}
