import type { AcademicTask, Course, Priority, TaskStatus } from '../types/domain';

export type SearchKind = 'all' | 'courses' | 'tasks';
export type SearchSort = 'relevance' | 'due_asc' | 'due_desc' | 'recent' | 'priority';
export interface SearchQuery {
  q: string;
  kind: SearchKind;
  courseId: string;
  status: TaskStatus | 'all';
  priority: Priority | 'all';
  dueFrom: string;
  dueTo: string;
  sort: SearchSort;
}
export type SearchResult =
  | { kind: 'course'; course: Course; score: number }
  | { kind: 'task'; task: AcademicTask; course?: Course; score: number };

export const defaultSearchQuery: SearchQuery = {
  q: '', kind: 'all', courseId: '', status: 'all', priority: 'all', dueFrom: '', dueTo: '', sort: 'relevance',
};

export function normalizeSearch(value: string): string {
  return value.normalize('NFKD').toLocaleLowerCase().replace(/[\u064b-\u065f\u0670\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim();
}

function scoreFields(fields: string[], query: string): number {
  const words = normalizeSearch(query).split(' ').filter(Boolean);
  if (!words.length) return 1;
  const normalized = fields.map(normalizeSearch);
  if (!words.every(word => normalized.some(field => field.includes(word)))) return 0;
  return normalized.reduce((score, field, index) => {
    const weight = index < 2 ? 5 : index < 4 ? 3 : 1;
    if (field === normalizeSearch(query)) return Math.max(score, 100 * weight);
    if (field.startsWith(normalizeSearch(query))) return Math.max(score, 40 * weight);
    if (field.includes(normalizeSearch(query))) return Math.max(score, 20 * weight);
    return score + words.filter(word => field.includes(word)).length * weight;
  }, 0);
}

const priorityRank: Record<Priority, number> = { high: 3, medium: 2, low: 1 };
export function searchWorkspace(courses: Course[], tasks: AcademicTask[], query: SearchQuery): SearchResult[] {
  const byId = new Map(courses.map(course => [course.id, course]));
  const results: SearchResult[] = [];
  if (query.kind !== 'tasks') for (const course of courses) {
    if (query.courseId && course.id !== query.courseId) continue;
    // Task-only filters should not yield unrelated course cards.
    if (query.status !== 'all' || query.priority !== 'all' || query.dueFrom || query.dueTo) continue;
    const score = scoreFields([course.name, course.nameAr || '', course.code, course.instructor, course.instructorAr || '', course.description, course.descriptionAr || ''], query.q);
    if (score) results.push({ kind: 'course', course, score });
  }
  if (query.kind !== 'courses') for (const task of tasks) {
    if (query.courseId && task.courseId !== query.courseId) continue;
    if (query.status !== 'all' && task.status !== query.status) continue;
    if (query.priority !== 'all' && task.priority !== query.priority) continue;
    if (query.dueFrom && task.dueDate < query.dueFrom) continue;
    if (query.dueTo && task.dueDate > query.dueTo) continue;
    const course = byId.get(task.courseId);
    const score = scoreFields([task.title, task.titleAr || '', course?.code || '', course?.name || '', course?.nameAr || '', task.description, task.descriptionAr || '', course?.instructor || '', course?.instructorAr || ''], query.q);
    if (score) results.push({ kind: 'task', task, course, score });
  }
  return results.sort((a, b) => {
    if (query.sort === 'relevance' && query.q.trim() && b.score !== a.score) return b.score - a.score;
    if (query.sort === 'priority') {
      const delta = (b.kind === 'task' ? priorityRank[b.task.priority] : 0) - (a.kind === 'task' ? priorityRank[a.task.priority] : 0);
      if (delta) return delta;
    }
    if (query.sort === 'due_asc' || query.sort === 'due_desc') {
      const aDate = a.kind === 'task' ? a.task.dueDate : '9999-12-31';
      const bDate = b.kind === 'task' ? b.task.dueDate : '9999-12-31';
      if (aDate !== bDate) return query.sort === 'due_asc' ? aDate.localeCompare(bDate) : bDate.localeCompare(aDate);
    }
    const aUpdated = a.kind === 'task' ? a.task.updatedAt : a.course.updatedAt;
    const bUpdated = b.kind === 'task' ? b.task.updatedAt : b.course.updatedAt;
    return bUpdated.localeCompare(aUpdated);
  });
}

export function queryFromParams(params: URLSearchParams): SearchQuery {
  const kind = params.get('kind');
  const status = params.get('status');
  const priority = params.get('priority');
  const sort = params.get('sort');
  return {
    q: params.get('q') || '',
    kind: kind === 'courses' || kind === 'tasks' ? kind : 'all',
    courseId: params.get('course') || '',
    status: status === 'todo' || status === 'in_progress' || status === 'completed' ? status : 'all',
    priority: priority === 'low' || priority === 'medium' || priority === 'high' ? priority : 'all',
    dueFrom: /^\d{4}-\d{2}-\d{2}$/.test(params.get('from') || '') ? params.get('from')! : '',
    dueTo: /^\d{4}-\d{2}-\d{2}$/.test(params.get('to') || '') ? params.get('to')! : '',
    sort: sort === 'due_asc' || sort === 'due_desc' || sort === 'recent' || sort === 'priority' ? sort : 'relevance',
  };
}

export function queryToParams(query: SearchQuery): URLSearchParams {
  const params = new URLSearchParams();
  if (query.q) params.set('q', query.q);
  if (query.kind !== 'all') params.set('kind', query.kind);
  if (query.courseId) params.set('course', query.courseId);
  if (query.status !== 'all') params.set('status', query.status);
  if (query.priority !== 'all') params.set('priority', query.priority);
  if (query.dueFrom) params.set('from', query.dueFrom);
  if (query.dueTo) params.set('to', query.dueTo);
  if (query.sort !== 'relevance') params.set('sort', query.sort);
  return params;
}