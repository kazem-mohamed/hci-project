import type { AcademicTask } from '../../types/domain';

export interface DueWeek {
  label: string;
  start: string;
  end: string;
  active: number;
  completed: number;
  total: number;
}

const dateKey = (year: number, month: number, day: number) => `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

export function dueWeeksForMonth(tasks: AcademicTask[], monthDate: Date): DueWeek[] {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const monthKey = dateKey(year, month, 1).slice(0, 7);
  const days = new Date(year, month + 1, 0).getDate();
  const buckets: DueWeek[] = [];

  for (let startDay = 1; startDay <= days; startDay += 7) {
    const endDay = Math.min(startDay + 6, days);
    const due = tasks.filter(task => task.dueDate.startsWith(monthKey) && Number(task.dueDate.slice(8, 10)) >= startDay && Number(task.dueDate.slice(8, 10)) <= endDay);
    const completed = due.filter(task => task.status === 'completed').length;
    buckets.push({ label: `${startDay}–${endDay}`, start: dateKey(year, month, startDay), end: dateKey(year, month, endDay), active: due.length - completed, completed, total: due.length });
  }

  return buckets;
}
