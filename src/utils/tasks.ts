import type { AcademicTask, Priority, TaskStatus, Language } from '../types/domain';
import { taskText } from './localized';

export interface TaskQuery { search: string; status: TaskStatus | 'all'; priority: Priority | 'all'; courseId: string; sort: 'due_asc' | 'due_desc' | 'priority' }
const rank: Record<Priority, number> = { high: 3, medium: 2, low: 1 };

export function selectTasks(tasks: AcademicTask[], query: TaskQuery, language: Language): AcademicTask[] {
  const needle = query.search.trim().toLocaleLowerCase();
  return tasks.filter(task =>
    (!needle || taskText(task, 'title', language).toLocaleLowerCase().includes(needle)) &&
    (query.status === 'all' || task.status === query.status) &&
    (query.priority === 'all' || task.priority === query.priority) &&
    (!query.courseId || task.courseId === query.courseId)
  ).sort((a, b) => {
    if (query.sort === 'priority') return rank[b.priority] - rank[a.priority] || a.dueDate.localeCompare(b.dueDate);
    return query.sort === 'due_desc' ? b.dueDate.localeCompare(a.dueDate) : a.dueDate.localeCompare(b.dueDate);
  });
}
