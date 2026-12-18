import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarDays } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useProductPath } from '../../utils/productPath';
import { useText } from '../../i18n/messages';
import type { AcademicTask } from '../../types/domain';
import { formatDate, dateDifference } from '../../utils/dates';
import { PriorityBadge, StatusBadge } from '../../components/ui/Primitives';
import { courseText, taskText } from '../../utils/localized';

export function TaskRow({ task }: { task: AcademicTask }) {
  const path = useProductPath();
  const { courses } = useAppData();
  const { language } = useText();
  const course = courses.find(item => item.id === task.courseId);
  const overdue = task.status !== 'completed' && dateDifference(task.dueDate) < 0;
  const statusMark = task.status === 'completed'
    ? 'border-brand bg-brand text-white'
    : task.status === 'in_progress'
      ? 'border-brand after:absolute after:inset-1 after:rounded-full after:bg-brand after:content-[\'\']'
      : 'border-muted bg-transparent';
  return <Link className="grid min-h-[77px] grid-cols-[17px_minmax(0,1fr)_auto_auto_auto_16px] items-center gap-4 border-b border-stroke/60 px-3 py-3 transition hover:bg-surface-raised max-[1250px]:grid-cols-[17px_minmax(140px,1fr)_auto_auto_16px] max-[740px]:grid-cols-[17px_minmax(0,1fr)_auto] max-[740px]:gap-2.5" to={path(`/tasks/${task.id}`)}>
    <span className={`relative grid size-[17px] shrink-0 place-items-center rounded-full border-[1.5px] ${statusMark}`} aria-hidden="true">{task.status === 'completed' && <span className="text-[10px] leading-none">✓</span>}</span>
    <span className="min-w-0">
      <strong className="block overflow-hidden text-ellipsis whitespace-nowrap text-[13px] font-medium text-content">{taskText(task, 'title', language)}</strong>
      <small className="mt-1 block overflow-hidden text-ellipsis whitespace-nowrap text-[10px] text-muted"><bdi dir="ltr">{course?.code || '—'}</bdi><span className="mx-1.5 text-brand">·</span>{course ? courseText(course, 'name', language) : ''}</small>
    </span>
    <span className={`flex items-center gap-1.5 whitespace-nowrap text-[11px] ${overdue ? 'font-medium text-rose-600 underline decoration-brand underline-offset-4 dark:text-rose-400' : 'text-muted'}`}><CalendarDays className="max-[740px]:hidden" size={15} />{formatDate(task.dueDate, language, { day: 'numeric', month: 'short' })}</span>
    <span className="max-[1250px]:hidden"><PriorityBadge priority={task.priority} /></span>
    <span className="max-[740px]:hidden"><StatusBadge status={task.status} /></span>
    <ArrowUpRight className="text-brand max-[740px]:hidden" size={17} />
  </Link>;
}
