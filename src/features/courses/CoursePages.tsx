import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Plus, Trash2, Pencil, UserRound } from 'lucide-react';
import { PageIntro, SectionHead, EmptyState, Button, InlineLink } from '../../components/ui/Primitives';
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog';
import { useAppData } from '../../context/AppDataContext';
import { useText } from '../../i18n/messages';
import type { Course } from '../../types/domain';
import { CourseForm } from './CourseForm';
import { TaskRow } from '../tasks/TaskRow';
import { TaskForm } from '../tasks/TaskForm';
import { courseText } from '../../utils/localized';
import { useProductPath } from '../../utils/productPath';

function CourseCard({ course }: { course: Course }) {
  const path = useProductPath();
  const { tasks } = useAppData();
  const { t, language } = useText();
  const related = tasks.filter(task => task.courseId === course.id);
  const done = related.filter(task => task.status === 'completed').length;
  return <Link to={path(`/courses/${course.id}`)} className="group flex min-h-[330px] flex-col rounded-2xl border border-stroke/60 bg-surface p-7 transition duration-300 hover:-translate-y-1 hover:border-brand"><div className="mb-8 flex items-start justify-between"><span className="grid size-11 flex-none place-items-center rounded-xl bg-brand/10 text-brand"><BookOpen size={19} /></span><span className="text-muted transition group-hover:translate-x-1 group-hover:text-brand rtl:group-hover:-translate-x-1"><ArrowRight size={19} /></span></div><span className="text-[11px] font-semibold tracking-[.12em] text-brand" dir="ltr">{course.code}</span><h2 className="mb-2 mt-2.5 text-2xl font-medium leading-tight tracking-[-.045em]">{courseText(course, 'name', language)}</h2><p className="mb-5 line-clamp-3 text-[13px] leading-relaxed text-muted">{courseText(course, 'description', language)}</p><div className="mt-auto flex justify-between gap-2 text-[10px] text-muted"><span className="flex min-w-0 items-center gap-1.5 overflow-hidden text-ellipsis whitespace-nowrap"><UserRound size={15} className="shrink-0" />{courseText(course, 'instructor', language)}</span><span>{done}/{related.length} {t('completed').toLowerCase()}</span></div><div className="mt-4 h-[3px] overflow-hidden rounded-full bg-surface-raised" aria-label={`${done} of ${related.length} completed`}><span className="block h-full bg-brand transition-[width] duration-500" style={{ width: `${related.length ? done / related.length * 100 : 0}%` }} /></div></Link>;
}

export function CoursesPage() {
  const { courses } = useAppData();
  const { t } = useText();
  const [formOpen, setFormOpen] = useState(false);
  return <><PageIntro eyebrow={t('coursesEyebrow')} title={t('coursesTitle')} lead={t('coursesLead')} action={<Button variant="primary" onClick={() => setFormOpen(true)}><Plus size={17} />{t('addCourse')}</Button>} />{courses.length ? <div className="grid grid-cols-1 gap-[18px] md:grid-cols-2 xl:grid-cols-3">{courses.map(course => <CourseCard key={course.id} course={course} />)}</div> : <EmptyState title={t('noCourses')} body={t('noCoursesBody')} action={<Button variant="primary" onClick={() => setFormOpen(true)}><Plus size={17} />{t('addCourse')}</Button>} />}<CourseForm open={formOpen} onClose={() => setFormOpen(false)} /></>;
}

export function CourseDetailPage() {
  const path = useProductPath();
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { courses, tasks, deleteCourse, busy, notify } = useAppData();
  const { t, language } = useText();
  const [formOpen, setFormOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [taskFormOpen, setTaskFormOpen] = useState(false);
  const course = courses.find(item => item.id === courseId);
  const related = tasks.filter(task => task.courseId === courseId).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const BackIcon = language === 'ar' ? ArrowRight : ArrowLeft;
  if (!course) return <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-stroke text-center text-muted"><BookOpen size={30} /><h1>{t('noCourses')}</h1><Link to={path("/courses")}><InlineLink>{t('backCourses')}</InlineLink></Link></div>;
  async function remove() { if (!course) return; try { await deleteCourse(course.id); notify(t('courseDeleted')); setConfirmOpen(false); navigate(path('/courses')); } catch { /* Context shows the API error. */ } }
  return <><Link className="mb-8 mt-1 inline-flex items-center gap-2.5 text-xs text-muted transition hover:text-brand" to={path("/courses")}><BackIcon size={17} />{t('backCourses')}</Link><div className="relative flex min-h-[290px] items-end justify-between gap-5 overflow-hidden border-b border-stroke pb-11 max-md:flex-col max-md:items-start"><div><span className={language === 'ar' ? 'inline-block text-[13px] font-medium leading-[1.5] text-brand' : 'inline-block text-[11px] font-semibold leading-tight tracking-[.14em] text-brand'} dir="ltr">{course.code} / {t('courses').toUpperCase()}</span><h1 className="mb-4 mt-5 max-w-[800px] text-[clamp(39px,4vw,61px)] font-medium leading-tight tracking-[-.06em]">{courseText(course, 'name', language)}</h1><p className="m-0 max-w-[650px] text-[17px] leading-relaxed text-muted">{courseText(course, 'description', language)}</p></div><div className="flex flex-none gap-2.5 max-md:mt-6"><Button onClick={() => setFormOpen(true)}><Pencil size={16} />{t('edit')}</Button><Button variant="ghost" onClick={() => setConfirmOpen(true)}><Trash2 size={16} />{t('delete')}</Button></div></div><div className="grid grid-cols-1 border-b border-stroke sm:grid-cols-3"><div className="py-6 pe-5"><span className="block text-[11px] text-muted">{t('instructor')}</span><strong className="mt-1.5 block text-[21px] font-medium">{courseText(course, 'instructor', language)}</strong></div><div className="border-s border-stroke py-6 ps-6"><span className="block text-[11px] text-muted">{t('totalTasks')}</span><strong className="mt-1.5 block text-[21px] font-medium">{related.length}</strong></div><div className="border-s border-stroke py-6 ps-6"><span className="block text-[11px] text-muted">{t('completed')}</span><strong className="mt-1.5 block text-[21px] font-medium">{related.filter(task => task.status === 'completed').length}</strong></div></div><section className="mt-[52px] min-w-0"><SectionHead title={t('courseTasks')} action={<div className="flex flex-wrap items-center gap-4"><Button type="button" onClick={() => setTaskFormOpen(true)}><Plus size={16} />{t('addTask')}</Button><Link to={path(`/tasks?course=${course.id}`)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline">{t('viewAll')}<ArrowRight size={16} /></Link></div>} />{related.length ? <div className="border-t border-stroke">{related.map(task => <TaskRow key={task.id} task={task} />)}</div> : <EmptyState title={t('noTasks')} body={t('noTasksBody')} action={<Button type="button" variant="primary" onClick={() => setTaskFormOpen(true)}><Plus size={16} />{t('addTask')}</Button>} />}</section><TaskForm open={taskFormOpen} defaultCourseId={course.id} onClose={() => setTaskFormOpen(false)} /><CourseForm open={formOpen} course={course} onClose={() => setFormOpen(false)} /><ConfirmDialog open={confirmOpen} title={t('deleteCourse')} body={t('deleteCourseBody')} busy={busy} onCancel={() => setConfirmOpen(false)} onConfirm={() => void remove()} /></>;
}
