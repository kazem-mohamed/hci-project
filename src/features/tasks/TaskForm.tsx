import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Modal } from '../../components/feedback/Modal';
import { TextField, TextareaField } from '../../components/inputs/Field';
import { SelectField } from '../../components/inputs/SelectField';
import { DatePicker } from '../../components/inputs/DatePicker';
import { Button } from '../../components/ui/Primitives';
import { useAppData } from '../../context/AppDataContext';
import { useText } from '../../i18n/messages';
import type { AcademicTask, TaskInput, Priority, TaskStatus } from '../../types/domain';
import { taskText } from '../../utils/localized';
import { courseText } from '../../utils/localized';

const blank: TaskInput = { title: '', description: '', courseId: '', dueDate: '', priority: 'medium', status: 'todo' };

export function TaskForm({ open, task, defaultCourseId = '', onClose }: { open: boolean; task?: AcademicTask; defaultCourseId?: string; onClose: () => void }) {
  const { courses, createTask, updateTask, busy, notify } = useAppData();
  const { t, language } = useText();
  const firstField = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState<TaskInput>(blank);
  const [errors, setErrors] = useState<Partial<Record<keyof TaskInput, string>>>({});

  useEffect(() => { if (open) { setDraft(task ? { title: taskText(task, 'title', language), description: taskText(task, 'description', language), courseId: task.courseId, dueDate: task.dueDate, priority: task.priority, status: task.status } : { ...blank, courseId: defaultCourseId }); setErrors({}); requestAnimationFrame(() => firstField.current?.querySelector('input')?.focus()); } }, [open, task, defaultCourseId, language]);
  function set<K extends keyof TaskInput>(key: K, value: TaskInput[K]) { setDraft(old => ({ ...old, [key]: value })); setErrors(old => ({ ...old, [key]: undefined })); }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const next: Partial<Record<keyof TaskInput, string>> = {};
    if (!draft.title.trim()) next.title = t('required');
    if (!draft.description.trim()) next.description = t('required');
    if (!courses.some(course => course.id === draft.courseId)) next.courseId = t('required');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.dueDate) || Number.isNaN(Date.parse(`${draft.dueDate}T12:00:00`))) next.dueDate = t('invalidDate');
    setErrors(next);
    if (Object.keys(next).length) { requestAnimationFrame(() => firstField.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()); return; }
    try {
      const normalized = { ...draft, title: draft.title.trim(), description: draft.description.trim() };
      const input: TaskInput = language === 'ar' ? { ...normalized, title: task?.title || normalized.title, description: task?.description || normalized.description, titleAr: normalized.title, descriptionAr: normalized.description } : normalized;
      if (task) await updateTask(task.id, input); else await createTask(input);
      notify(task ? t('taskUpdated') : t('taskCreated'));
      onClose();
    } catch { /* Context shows the API error. */ }
  }
  return <Modal open={open} title={task ? t('editTask') : t('addTask')} onClose={onClose}><form className="grid gap-5" onSubmit={submit} noValidate>
    <div ref={firstField} className="grid gap-5"><TextField label={t('taskTitle')} value={draft.title} onChange={event => set('title', event.target.value)} error={errors.title} required placeholder="Finish interaction map" /><TextareaField label={t('description')} value={draft.description} onChange={event => set('description', event.target.value)} error={errors.description} required rows={3} /><div className="grid grid-cols-1 gap-4 sm:grid-cols-2"><SelectField label={t('associatedCourse')} options={courses.map(course => ({ value: course.id, label: `${course.code} · ${courseText(course, 'name', language)}` }))} value={draft.courseId} onChange={value => set('courseId', value)} error={errors.courseId} required /><DatePicker label={t('dueDate')} value={draft.dueDate} onChange={value => set('dueDate', value)} error={errors.dueDate} required /></div><div className="grid grid-cols-1 gap-4 sm:grid-cols-2"><SelectField label={t('priority')} options={(['low', 'medium', 'high'] as Priority[]).map(value => ({ value, label: t(value) }))} value={draft.priority} onChange={value => set('priority', value as Priority)} /><SelectField label={t('status')} options={(['todo', 'in_progress', 'completed'] as TaskStatus[]).map(value => ({ value, label: value === 'todo' ? t('toDo') : value === 'in_progress' ? t('inProgress') : t('completed') }))} value={draft.status} onChange={value => set('status', value as TaskStatus)} /></div></div>
    <div className="mt-6 flex justify-end gap-2.5 border-t border-stroke/70 pt-5"><Button type="button" onClick={onClose}>{t('cancel')}</Button><Button type="submit" variant="primary" loading={busy}>{t('save')}</Button></div>
  </form></Modal>;
}
