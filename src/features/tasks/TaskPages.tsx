import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CalendarDays, ListTodo, Pencil, Plus, Trash2 } from 'lucide-react';
import { TextField } from '../../components/inputs/Field';
import { SelectField } from '../../components/inputs/SelectField';
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog';
import { PageIntro, SectionHead, EmptyState, Button, InlineLink, PriorityBadge, StatusBadge } from '../../components/ui/Primitives';
import { useAppData } from '../../context/AppDataContext';
import { useText } from '../../i18n/messages';
import { formatDate } from '../../utils/dates';
import { selectTasks, type TaskQuery } from '../../utils/tasks';
import type { Priority, TaskStatus } from '../../types/domain';
import { TaskForm } from './TaskForm';
import { TaskRow } from './TaskRow';
import { courseText, taskText } from '../../utils/localized';
import { useProductPath } from '../../utils/productPath';

export function TasksPage() {
  const { tasks, courses } = useAppData();
  const { t, language } = useText();
  const [params] = useSearchParams();
  const statusParam = params.get('status');
  const routeStatus: TaskQuery['status'] = statusParam === 'todo' || statusParam === 'in_progress' || statusParam === 'completed' ? statusParam : 'all';
  const routeCourse = params.get('course') || '';
  const [query, setQuery] = useState<TaskQuery>({ search: '', status: routeStatus, priority: 'all', courseId: routeCourse, sort: 'due_asc' });
  useEffect(() => { setQuery(old => ({ ...old, status: routeStatus, courseId: routeCourse })); }, [routeStatus, routeCourse]);
  const [formOpen, setFormOpen] = useState(false);
  const visible = useMemo(() => selectTasks(tasks, query, language), [tasks, query, language]);
  const filtered = Boolean(query.search || query.status !== 'all' || query.priority !== 'all' || query.courseId);
  function update<K extends keyof TaskQuery>(key: K, value: TaskQuery[K]) { setQuery(old => ({ ...old, [key]: value })); }
  return <><PageIntro eyebrow={t('tasksEyebrow')} title={t('tasksTitle')} lead={t('tasksLead')} action={<Button variant="primary" onClick={() => setFormOpen(true)}><Plus size={17} />{t('addTask')}</Button>} /><section className="mb-[42px] rounded-2xl border border-stroke/50 bg-surface p-6 max-sm:p-4" aria-label={t('searchTasks')}><div className="flex items-end justify-between gap-4 max-[620px]:flex-col max-[620px]:items-stretch"><TextField label={t('search')} type="search" value={query.search} onChange={event => update('search', event.target.value)} onClear={() => update('search', '')} placeholder={t('searchTasks')} /><span className="pb-2.5 text-xs whitespace-nowrap text-muted max-[620px]:self-end">{visible.length} / {tasks.length} {t('tasksCount')}</span></div><div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4"><SelectField label={t('filterStatus')} value={query.status} onChange={value => update('status', value as TaskQuery['status'])} options={[{ value: 'all', label: t('all') }, { value: 'todo', label: t('toDo') }, { value: 'in_progress', label: t('inProgress') }, { value: 'completed', label: t('completed') }]} /><SelectField label={t('filterPriority')} value={query.priority} onChange={value => update('priority', value as TaskQuery['priority'])} options={[{ value: 'all', label: t('all') }, ...(['low', 'medium', 'high'] as Priority[]).map(value => ({ value, label: t(value) }))]} /><SelectField label={t('filterCourse')} value={query.courseId} onChange={value => update('courseId', value)} options={[{ value: '', label: t('all') }, ...courses.map(course => ({ value: course.id, label: course.code }))]} /><SelectField label={t('sortBy')} value={query.sort} onChange={value => update('sort', value as TaskQuery['sort'])} options={[{ value: 'due_asc', label: t('dueSoon') }, { value: 'due_desc', label: t('dueLate') }, { value: 'priority', label: t('priorityHigh') }]} /></div>{filtered && <button type="button" className="mt-4 border-0 bg-transparent p-0 text-xs font-semibold text-brand hover:underline" onClick={() => setQuery({ search: '', status: 'all', priority: 'all', courseId: '', sort: 'due_asc' })}>{t('clear')}</button>}</section><section className="mt-[52px] min-w-0"><SectionHead title={t('totalTasks')} />{visible.length ? <div className="border-t border-stroke">{visible.map(task => <TaskRow key={task.id} task={task} />)}</div> : <EmptyState title={t('noTasks')} body={t('noTasksBody')} action={filtered ? <Button onClick={() => setQuery({ search: '', status: 'all', priority: 'all', courseId: '', sort: 'due_asc' })}>{t('clear')}</Button> : <Button variant="primary" onClick={() => setFormOpen(true)}>{t('addTask')}</Button>} />}</section><TaskForm open={formOpen} onClose={() => setFormOpen(false)} /></>;
}

export function TaskDetailPage() {
  const path = useProductPath();
  const { taskId } = useParams();
  const navigate = useNavigate();
  const { tasks, courses, deleteTask, setTaskStatus, busy, notify } = useAppData();
  const { t, language } = useText();
  const [formOpen, setFormOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const task = tasks.find(item => item.id === taskId);
  const course = courses.find(item => item.id === task?.courseId);
  const BackIcon = language === 'ar' ? ArrowRight : ArrowLeft;
  if (!task) return <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-stroke text-center text-muted"><ListTodo size={30} /><h1>{t('noTasks')}</h1><Link to={path("/tasks")}><InlineLink>{t('backTasks')}</InlineLink></Link></div>;
  async function remove() { if (!task) return; try { await deleteTask(task.id); notify(t('taskDeleted')); setConfirmOpen(false); navigate(path('/tasks')); } catch { /* Context shows the API error. */ } }
  async function changeStatus(value: string) { if (!task) return; try { await setTaskStatus(task.id, value as TaskStatus); notify(t('taskUpdated')); } catch { /* Context shows the API error. */ } }
  return <><Link className="mb-8 mt-1 inline-flex items-center gap-2.5 text-xs text-muted transition hover:text-brand" to={path("/tasks")}><BackIcon size={17} />{t('backTasks')}</Link><div className="relative flex min-h-[290px] items-end justify-between gap-5 overflow-hidden border-b border-stroke pb-11 max-md:flex-col max-md:items-start"><div><span className="eyebrow">{course?.code || t('tasks')} / {t('tasks').toUpperCase()}</span><h1 className="mb-4 mt-5 max-w-[800px] text-[clamp(39px,4vw,61px)] font-medium leading-tight tracking-[-.06em]">{taskText(task, 'title', language)}</h1><p className="m-0 max-w-[650px] text-[17px] leading-relaxed text-muted">{taskText(task, 'description', language)}</p></div><div className="flex flex-none gap-2.5 max-md:mt-6"><Button onClick={() => setFormOpen(true)}><Pencil size={16} />{t('edit')}</Button><Button variant="ghost" onClick={() => setConfirmOpen(true)}><Trash2 size={16} />{t('delete')}</Button></div></div><div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"><section className="min-h-[150px] rounded-xl border border-stroke/50 bg-surface p-5"><span className="mb-6 block text-[11px] text-muted">{t('associatedCourse')}</span><Link to={path(`/courses/${course?.id}`)} className="flex items-center gap-2.5 text-content"><span className="grid size-9 flex-none place-items-center rounded-xl bg-brand/10 text-brand"><ListTodo size={18} /></span><span className="min-w-0 flex-1"><strong className="block overflow-hidden text-ellipsis whitespace-nowrap text-xs font-semibold">{course ? courseText(course, 'name', language) : '—'}</strong><small className="block text-[10px] text-muted" dir="ltr">{course?.code}</small></span><ArrowRight size={17} /></Link></section><section className="min-h-[150px] rounded-xl border border-stroke/50 bg-surface p-5"><span className="mb-6 block text-[11px] text-muted">{t('dueDate')}</span><strong className="flex items-center gap-2.5 text-base font-medium"><CalendarDays size={18} />{formatDate(task.dueDate, language, { day: 'numeric', month: 'long', year: 'numeric' })}</strong></section><section className="min-h-[150px] rounded-xl border border-stroke/50 bg-surface p-5"><span className="mb-6 block text-[11px] text-muted">{t('priority')}</span><PriorityBadge priority={task.priority} /></section><section className="min-h-[150px] rounded-xl border border-stroke/50 bg-surface p-5"><span className="mb-6 block text-[11px] text-muted">{t('status')}</span><StatusBadge status={task.status} /></section></div><section className="mt-12 flex items-end justify-between gap-6 rounded-xl border border-stroke bg-surface px-7 py-6 max-md:flex-col max-md:items-stretch"><div><span className="eyebrow">{t('status').toUpperCase()}</span><h2>{t('statusPrompt')}</h2></div><SelectField label={t('status')} value={task.status} onChange={value => void changeStatus(value)} disabled={busy} options={(['todo', 'in_progress', 'completed'] as TaskStatus[]).map(value => ({ value, label: value === 'todo' ? t('toDo') : value === 'in_progress' ? t('inProgress') : t('completed') }))} /></section><TaskForm open={formOpen} task={task} onClose={() => setFormOpen(false)} /><ConfirmDialog open={confirmOpen} title={t('deleteTask')} body={t('deleteTaskBody')} busy={busy} onCancel={() => setConfirmOpen(false)} onConfirm={() => void remove()} /></>;
}
