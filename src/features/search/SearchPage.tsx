import { useMemo } from 'react';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { DatePicker } from '../../components/inputs/DatePicker';
import { TextField } from '../../components/inputs/Field';
import { SelectField } from '../../components/inputs/SelectField';
import { Button, PageIntro } from '../../components/ui/Primitives';
import { useAppData } from '../../context/AppDataContext';
import { useText } from '../../i18n/messages';
import { courseText } from '../../utils/localized';
import { defaultSearchQuery, queryFromParams, queryToParams, searchWorkspace, type SearchQuery } from '../../utils/search';
import { SearchResultRow } from './SearchResultRow';

export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const { courses, tasks } = useAppData();
  const { t, language } = useText();
  const query = queryFromParams(params);
  const set = <K extends keyof SearchQuery>(key: K, value: SearchQuery[K]) => setParams(queryToParams({ ...query, [key]: value }), { replace: true });
  const results = useMemo(() => searchWorkspace(courses, tasks, query), [courses, tasks, params]);
  const allKinds = useMemo(() => searchWorkspace(courses, tasks, { ...query, kind: 'all' }), [courses, tasks, params]);
  const courseCount = results.filter(result => result.kind === 'course').length;
  const taskCount = results.length - courseCount;
  const allCourseCount = allKinds.filter(result => result.kind === 'course').length;
  const allTaskCount = allKinds.length - allCourseCount;
  const hasFilters = params.size > 0;
  return <>
    <PageIntro eyebrow={t('searchEyebrow')} title={t('searchTitle')} lead={t('searchLead')} />
    <section className="rounded-2xl border border-stroke/70 bg-surface p-7 max-[740px]:p-5" aria-label={t('advancedSearch')}>
      <div className="flex items-end gap-6 max-[480px]:flex-col max-[480px]:items-stretch max-[480px]:gap-3"><TextField className="flex-1" label={t('searchWorkspace')} type="search" value={query.q} onChange={event => set('q', event.target.value)} onClear={() => set('q', '')} placeholder={t('searchPlaceholder')} autoComplete="off" /><div className="flex min-h-[53px] min-w-[115px] items-center gap-2 rounded-xl bg-surface-raised px-3.5 text-xs text-muted max-[480px]:min-h-10 [&>svg]:text-brand [&>strong]:text-[21px] [&>strong]:font-semibold [&>strong]:text-content"><Search size={16} /><strong>{results.length}</strong><span>{t('searchResults')}</span></div></div>
      <div className="my-6 flex gap-2 overflow-x-auto border-b border-stroke pb-4" role="group" aria-label={t('resultType')}>{(['all', 'courses', 'tasks'] as const).map(kind => <button type="button" key={kind} className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${query.kind === kind ? 'border-brand bg-brand text-white' : 'border-stroke text-muted hover:border-brand hover:text-brand'} [&>span]:opacity-75` } aria-pressed={query.kind === kind} onClick={() => set('kind', kind)}>{kind === 'all' ? t('all') : t(kind)}<span>{kind === 'all' ? allKinds.length : kind === 'courses' ? allCourseCount : allTaskCount}</span></button>)}</div>
      <div className="mb-4 flex items-center justify-between gap-4 [&>span]:inline-flex [&>span]:items-center [&>span]:gap-2 [&>span]:text-sm [&>span]:font-semibold [&>span_svg]:text-brand"><span><SlidersHorizontal size={16} />{t('advancedFilters')}</span>{hasFilters && <Button variant="ghost" type="button" onClick={() => setParams(queryToParams(defaultSearchQuery))}><RotateCcw size={15} />{t('clearAll')}</Button>}</div>
      <div className="grid grid-cols-1 gap-x-3.5 gap-y-5 sm:grid-cols-2 xl:grid-cols-3">
        <SelectField label={t('filterCourse')} value={query.courseId} onChange={value => set('courseId', value)} options={[{ value: '', label: t('all') }, ...courses.map(course => ({ value: course.id, label: `${course.code} · ${courseText(course, 'name', language)}` }))]} />
        <SelectField label={t('filterStatus')} value={query.status} onChange={value => set('status', value as SearchQuery['status'])} options={[{ value: 'all', label: t('all') }, { value: 'todo', label: t('toDo') }, { value: 'in_progress', label: t('inProgress') }, { value: 'completed', label: t('completed') }]} />
        <SelectField label={t('filterPriority')} value={query.priority} onChange={value => set('priority', value as SearchQuery['priority'])} options={[{ value: 'all', label: t('all') }, { value: 'high', label: t('high') }, { value: 'medium', label: t('medium') }, { value: 'low', label: t('low') }]} />
        <SelectField label={t('sortBy')} value={query.sort} onChange={value => set('sort', value as SearchQuery['sort'])} options={[{ value: 'relevance', label: t('sortRelevance') }, { value: 'due_asc', label: t('dueSoon') }, { value: 'due_desc', label: t('dueLate') }, { value: 'recent', label: t('sortRecent') }, { value: 'priority', label: t('priorityHigh') }]} />
        <DatePicker label={t('dueFrom')} value={query.dueFrom} onChange={value => set('dueFrom', value)} allowClear />
        <DatePicker label={t('dueTo')} value={query.dueTo} onChange={value => set('dueTo', value)} allowClear />
      </div>
    </section>
    <div className="mb-3 mt-9 flex justify-between gap-4 text-xs font-semibold text-muted max-[480px]:flex-col max-[480px]:gap-1"><span>{results.length} {t('searchResults')}</span><span>{courseCount} {t('courses')} · {taskCount} {t('tasks')}</span></div>
    <div className="grid gap-2" aria-live="polite">{results.length ? results.map(result => <SearchResultRow key={`${result.kind}-${result.kind === 'course' ? result.course.id : result.task.id}`} result={result} />) : <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-stroke bg-surface p-8 text-center [&_h2]:m-0 [&_h2]:text-xl [&_h2]:font-medium [&_p]:mb-5 [&_p]:mt-2 [&_p]:text-sm [&_p]:text-muted"><span className="mb-4 grid size-16 place-items-center rounded-full border border-brand text-brand"><Search size={25} /></span><h2>{t('searchEmptyTitle')}</h2><p>{t('searchEmpty')}</p><Button type="button" onClick={() => setParams(queryToParams(defaultSearchQuery))}>{t('clearAll')}</Button></div>}</div>
  </>;
}