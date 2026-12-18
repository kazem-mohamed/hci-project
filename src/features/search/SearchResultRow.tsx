import { ArrowUpRight, BookOpen, CalendarDays, ListTodo } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useText } from '../../i18n/messages';
import { courseText, taskText } from '../../utils/localized';
import { formatDate } from '../../utils/dates';
import type { SearchResult } from '../../utils/search';
import { useProductPath } from '../../utils/productPath';

export function SearchResultRow({ result, onClick }: { result: SearchResult; onClick?: () => void }) {
  const path = useProductPath();
  const { t, language } = useText();
  const course = result.kind === 'course' ? result.course : result.course;
  const title = result.kind === 'course' ? courseText(result.course, 'name', language) : taskText(result.task, 'title', language);
  const description = result.kind === 'course' ? courseText(result.course, 'description', language) : taskText(result.task, 'description', language);
  const href = path(result.kind === 'course' ? `/courses/${result.course.id}` : `/tasks/${result.task.id}`);
  return <Link to={href} onClick={onClick} className="flex min-h-[90px] min-w-0 items-center gap-4 rounded-xl border border-stroke/60 bg-surface p-4 transition hover:-translate-y-0.5 hover:border-brand hover:bg-surface-raised max-[480px]:gap-3 max-[480px]:p-3">
    <span className="grid size-[42px] shrink-0 place-items-center rounded-xl bg-brand/10 text-brand max-[480px]:size-9">{result.kind === 'course' ? <BookOpen size={20} /> : <ListTodo size={20} />}</span>
    <span className="grid min-w-0 flex-1 gap-1"><span className="text-[10px] font-semibold uppercase tracking-[.09em] text-brand max-[480px]:text-xs">{result.kind === 'course' ? t('courses') : t('tasks')} <span className="mx-1 text-stroke">/</span> <bdi>{course?.code || ''}</bdi></span><strong className="overflow-hidden text-ellipsis whitespace-nowrap text-sm font-semibold text-content">{title}</strong><span className="overflow-hidden text-ellipsis whitespace-nowrap text-xs text-muted max-[480px]:hidden">{description}</span></span>
    {result.kind === 'task' && <span className="flex shrink-0 items-center gap-1.5 text-[11px] text-muted max-[740px]:hidden"><CalendarDays size={14} />{formatDate(result.task.dueDate, language, { day: 'numeric', month: 'short' })}</span>}
    <ArrowUpRight className="shrink-0 text-brand" size={18} />
  </Link>;
}