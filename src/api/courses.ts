import { api } from './client';
import type { Course, CourseInput } from '../types/domain';

export const courseApi = {
  list: async () => (await api.get<Course[]>('/courses')).data,
  get: async (id: string) => (await api.get<Course>(`/courses/${id}`)).data,
  create: async (data: CourseInput, ownerId: string) => {
    const now = new Date().toISOString();
    return (await api.post<Course>('/courses', { ...data, ownerId, id: `course-${crypto.randomUUID()}`, createdAt: now, updatedAt: now })).data;
  },
  update: async (id: string, data: CourseInput) => (await api.patch<Course>(`/courses/${id}`, { ...data, updatedAt: new Date().toISOString() })).data,
  remove: async (id: string) => { await api.delete(`/courses/${id}`); },
};
