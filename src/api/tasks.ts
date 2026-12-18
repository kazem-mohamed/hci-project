import { api } from './client';
import type { AcademicTask, TaskInput, TaskStatus } from '../types/domain';

export const taskApi = {
  list: async () => (await api.get<AcademicTask[]>('/tasks')).data,
  get: async (id: string) => (await api.get<AcademicTask>(`/tasks/${id}`)).data,
  create: async (data: TaskInput, ownerId: string) => {
    const now = new Date().toISOString();
    return (await api.post<AcademicTask>('/tasks', { ...data, ownerId, id: `task-${crypto.randomUUID()}`, createdAt: now, updatedAt: now })).data;
  },
  update: async (id: string, data: TaskInput) => (await api.patch<AcademicTask>(`/tasks/${id}`, { ...data, updatedAt: new Date().toISOString() })).data,
  setStatus: async (id: string, status: TaskStatus) => (await api.patch<AcademicTask>(`/tasks/${id}`, { status, updatedAt: new Date().toISOString() })).data,
  remove: async (id: string) => { await api.delete(`/tasks/${id}`); },
};
