import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

export function apiMessage(error: unknown): string {
  const arabic = document.documentElement.lang === 'ar';
  if (axios.isAxiosError(error)) {
    if (error.code === 'ECONNABORTED') return arabic ? 'انتهت مهلة الطلب. حاول مرة أخرى.' : 'The request timed out. Try again.';
    if (!error.response) return arabic ? 'تعذّر الاتصال الآن. حاول مرة أخرى بعد قليل.' : 'Could not connect right now. Please try again shortly.';
    if (error.response.status === 404) return arabic ? 'لم يتم العثور على هذا العنصر.' : 'This item could not be found.';
    return arabic ? `أعاد الخادم الخطأ ${error.response.status}. حاول مرة أخرى.` : `The server returned ${error.response.status}. Try again.`;
  }
  return arabic ? 'حدث خطأ. حاول مرة أخرى.' : error instanceof Error ? error.message : 'Something went wrong. Try again.';
}
