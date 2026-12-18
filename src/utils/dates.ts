import type { Language } from '../types/domain';

export function formatDate(date: string, language: Language, options?: Intl.DateTimeFormatOptions): string {
  const value = /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(`${date}T12:00:00`) : new Date(date);
  return new Intl.DateTimeFormat(language === 'ar' ? 'ar-EG' : 'en-US', options ?? { day: 'numeric', month: 'short', year: 'numeric' }).format(value);
}

export function dateDifference(date: string): number {
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  return Math.round((new Date(`${date}T12:00:00`).getTime() - start) / 86400000);
}
