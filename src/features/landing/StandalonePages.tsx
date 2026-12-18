import { Link, useParams } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, CheckCircle2, ListTodo } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useText } from '../../i18n/messages';
import { formatDate } from '../../utils/dates';
import { courseText, taskText } from '../../utils/localized';
import { CoursesPage, CourseDetailPage } from '../courses/CoursePages';
import { TasksPage, TaskDetailPage } from '../tasks/TaskPages';
import { SearchPage } from '../search/SearchPage';
import { ProfilePage } from '../profile/ProfilePage';
import { SettingsPage } from '../profile/SettingsPage';
import { TaskRow } from '../tasks/TaskRow';

export function StandaloneCoursesPage() {
  const { courses, tasks } = useAppData();
  const { pick } = useText();
  return <><CoursesPage /><section className="site-editorial-strip mt-20 grid grid-cols-1 items-end gap-10 border-t border-stroke py-10 md:mt-24 md:grid-cols-[minmax(0,1.4fr)_minmax(260px,.6fr)] md:gap-15 [&_h2]:my-4 [&_h2]:text-[clamp(34px,3.8vw,52px)] [&_h2]:font-medium [&_h2]:leading-tight [&_h2]:tracking-tight [&_p]:max-w-[610px] [&_p]:text-base [&_p]:leading-[1.7] [&_p]:text-muted [&_a]:mt-6 [&_a]:inline-flex [&_a]:items-center [&_a]:gap-2 [&_a]:text-xs [&_a]:font-semibold [&_a]:text-brand"><div><span className="site-section-index text-[11px] font-semibold tracking-[.1em] text-brand">01 / {pick('COURSE MAP', 'خريطة المقررات')}</span><h2>{pick('Every class has its place.', 'لكل مقرر مكان واضح.')}</h2><p>{pick('Open a course to see its instructor, progress, and every related task. Updates here appear in the dashboard too.', 'افتح أي مقرر لترى المحاضر والتقدم وكل المهام المرتبطة به. كل تحديث هنا يظهر في الداشبورد أيضًا.')}</p><Link to="/explore/tasks">{pick('See all tasks', 'شاهد كل المهام')}<ArrowUpRight size={17} /></Link></div><div className="site-editorial-facts grid grid-cols-2 border-s border-stroke [&_span]:flex [&_span]:flex-col [&_span]:gap-1 [&_span]:px-4 [&_span]:text-[11px] [&_span]:text-muted [&_span+span]:border-s [&_span+span]:border-stroke [&_strong]:text-[50px] [&_strong]:font-medium [&_strong]:leading-none [&_strong]:text-content"><span><strong>{courses.length.toString().padStart(2, '0')}</strong>{pick('Courses', 'مقررات')}</span><span><strong>{tasks.length.toString().padStart(2, '0')}</strong>{pick('Tasks connected', 'مهام مرتبطة')}</span></div></section></>;
}

export function StandaloneCourseDetailPage() {
  const { courseId } = useParams();
  const { courses, tasks } = useAppData();
  const { language, pick, t } = useText();
  const course = courses.find(item => item.id === courseId);
  const related = tasks.filter(task => task.courseId === courseId);
  const completed = related.filter(task => task.status === 'completed').length;
  const next = related.filter(task => task.status !== 'completed').sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
  return <><CourseDetailPage />{course && <section className="site-detail-story mt-20 border-t border-stroke py-10 md:mt-24 [&_h2]:my-4 [&_h2]:text-[clamp(34px,3.8vw,52px)] [&_h2]:font-medium [&_h2]:leading-tight [&_h2]:tracking-tight [&_p]:max-w-[610px] [&_p]:text-base [&_p]:leading-[1.7] [&_p]:text-muted"><div className="site-detail-story-heading max-w-[680px]"><span className="site-section-index text-[11px] font-semibold tracking-[.1em] text-brand">02 / {pick('COURSE PULSE', 'نبض المقرر')}</span><h2>{pick('The work behind this course.', 'العمل المرتبط بهذا المقرر.')}</h2><p>{courseText(course, 'description', language)}</p></div><div className="site-detail-facts mt-9 grid grid-cols-1 gap-5 md:grid-cols-2 [&>div]:min-h-40 [&>div]:rounded-xl [&>div]:border [&>div]:border-stroke [&>div]:bg-surface [&>div]:p-6 [&>div>span]:text-xs [&>div>span]:text-muted [&_strong]:my-3 [&_strong]:block [&_strong]:text-[38px] [&_strong]:font-medium [&_strong]:leading-tight [&_strong_small]:text-[19px] [&_strong_small]:text-muted"><div><span>{t('completed')}</span><strong>{completed} <small>/ {related.length}</small></strong><div className="site-progress-line h-1 max-w-[300px] overflow-hidden rounded bg-surface-raised [&_i]:block [&_i]:h-full [&_i]:bg-brand"><i style={{ width: `${related.length ? completed / related.length * 100 : 0}%` }} /></div></div><div><span>{pick('Next task', 'المهمة القادمة')}</span><strong className="site-fact-task">{next ? taskText(next, 'title', language) : pick('All caught up', 'كل المهام منجزة')}</strong>{next && <small><CalendarDays size={14} />{formatDate(next.dueDate, language)}</small>}</div></div><Link to={`/explore/tasks?course=${course.id}`} className="site-detail-link">{pick('Plan this course', 'خطّط لهذا المقرر')}<ArrowUpRight size={17} /></Link></section>}</>;
}

export function StandaloneTasksPage() {
  const { tasks } = useAppData();
  const { pick, t } = useText();
  const active = tasks.filter(task => task.status !== 'completed').length;
  const completed = tasks.length - active;
  return <><TasksPage /><section className="site-editorial-strip mt-20 grid grid-cols-1 items-end gap-10 border-t border-stroke py-10 md:mt-24 md:grid-cols-[minmax(0,1.4fr)_minmax(260px,.6fr)] md:gap-15 [&_h2]:my-4 [&_h2]:text-[clamp(34px,3.8vw,52px)] [&_h2]:font-medium [&_h2]:leading-tight [&_h2]:tracking-tight [&_p]:max-w-[610px] [&_p]:text-base [&_p]:leading-[1.7] [&_p]:text-muted [&_a]:mt-6 [&_a]:inline-flex [&_a]:items-center [&_a]:gap-2 [&_a]:text-xs [&_a]:font-semibold [&_a]:text-brand"><div><span className="site-section-index text-[11px] font-semibold tracking-[.1em] text-brand">02 / {pick('THE WORKLIST', 'قائمة العمل')}</span><h2>{pick('A place for every next step.', 'مكان واضح لكل خطوة قادمة.')}</h2><p>{pick('Use the filters above to focus your task list. Advanced search reaches across course names, codes, instructors, and descriptions.', 'استخدم الفلاتر بالأعلى للتركيز على مهامك. البحث المتقدم يشمل أسماء المقررات وأكوادها والمحاضرين والأوصاف.')}</p><Link to="/explore/search">{pick('Open advanced search', 'افتح البحث المتقدم')}<ArrowUpRight size={17} /></Link></div><div className="site-editorial-facts grid grid-cols-2 border-s border-stroke [&_span]:flex [&_span]:flex-col [&_span]:gap-1 [&_span]:px-4 [&_span]:text-[11px] [&_span]:text-muted [&_span+span]:border-s [&_span+span]:border-stroke [&_strong]:text-[50px] [&_strong]:font-medium [&_strong]:leading-none [&_strong]:text-content"><span><strong>{active.toString().padStart(2, '0')}</strong>{pick('Active tasks', 'مهام نشطة')}</span><span><strong>{completed.toString().padStart(2, '0')}</strong>{t('completed')}</span></div></section></>;
}

export function StandaloneTaskDetailPage() {
  const { taskId } = useParams();
  const { tasks, courses } = useAppData();
  const { language, pick } = useText();
  const task = tasks.find(item => item.id === taskId);
  const course = courses.find(item => item.id === task?.courseId);
  const siblings = tasks.filter(item => item.courseId === task?.courseId && item.id !== task?.id).sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 3);
  return <><TaskDetailPage />{task && <section className="site-detail-story mt-20 border-t border-stroke py-10 md:mt-24 [&_h2]:my-4 [&_h2]:text-[clamp(34px,3.8vw,52px)] [&_h2]:font-medium [&_h2]:leading-tight [&_h2]:tracking-tight [&_p]:max-w-[610px] [&_p]:text-base [&_p]:leading-[1.7] [&_p]:text-muted"><div className="site-detail-story-heading max-w-[680px]"><span className="site-section-index text-[11px] font-semibold tracking-[.1em] text-brand">03 / {pick('IN CONTEXT', 'في سياقها')}</span><h2>{pick('Part of a bigger plan.', 'جزء من خطة أكبر.')}</h2><p>{course ? `${courseText(course, 'name', language)} · ${courseText(course, 'description', language)}` : pick('This task belongs to your semester plan.', 'المهمة دي جزء من خطة فصلك الدراسي.')}</p></div><div className="site-task-context my-7 flex flex-wrap gap-5 text-xs text-muted [&_span]:inline-flex [&_span]:items-center [&_span]:gap-2 [&_svg]:text-brand"><span><CheckCircle2 size={17} />{pick('Last updated', 'آخر تحديث')}: {formatDate(task.updatedAt, language)}</span><span><ListTodo size={17} />{siblings.length} {pick('other tasks in this course', 'مهام أخرى في المقرر')}</span></div>{siblings.length > 0 && <div className="site-related-tasks border-t border-stroke">{siblings.map(item => <TaskRow key={item.id} task={item} />)}</div>}</section>}</>;
}

export function StandaloneSearchPage() { return <SearchPage />; }
export function StandaloneSettingsPage() { return <SettingsPage />; }
export function StandaloneProfilePage() {
  const { pick } = useText();
  return <><ProfilePage /><section className="site-editorial-strip site-profile-note mt-20 grid grid-cols-1 items-end gap-10 border-t border-stroke py-10 md:mt-24 md:grid-cols-[minmax(0,1.4fr)_minmax(260px,.6fr)] md:gap-15 [&_h2]:my-4 [&_h2]:text-[clamp(34px,3.8vw,52px)] [&_h2]:font-medium [&_h2]:leading-tight [&_h2]:tracking-tight [&_p]:max-w-[610px] [&_p]:text-base [&_p]:leading-[1.7] [&_p]:text-muted [&_a]:mt-6 [&_a]:inline-flex [&_a]:items-center [&_a]:gap-2 [&_a]:text-xs [&_a]:font-semibold [&_a]:text-brand"><div><span className="site-section-index text-[11px] font-semibold tracking-[.1em] text-brand">04 / {pick('YOUR SPACE', 'مساحتك')}</span><h2>{pick('Made for your rhythm.', 'على إيقاعك أنت.')}</h2><p>{pick('Your identity and current work stay in sync with the dashboard. Adjust language and appearance on the separate settings page.', 'هويتك وشغلك الحالي متزامنين مع الداشبورد. اضبط اللغة والمظهر من صفحة الإعدادات المستقلة.')}</p><Link to="/explore/settings">{pick('Open settings', 'افتح الإعدادات')}<ArrowUpRight size={17} /></Link></div></section></>;
}
