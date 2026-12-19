import { api } from './client';
import type { Profile, ProfileInput, Language, Theme } from '../types/domain';

export const profileApi = {
  list: async () => (await api.get<Profile[]>('/profiles')).data,
  get: async (id: string) => (await api.get<Profile>(`/profiles/${id}`)).data,
  create: async (data: Profile) => (await api.post<Profile>('/profiles', data)).data,
  remove: async (id: string) => { await api.delete(`/profiles/${id}`); },
  update: async (id: string, data: ProfileInput) => (await api.patch<Profile>(`/profiles/${id}`, { ...data, updatedAt: new Date().toISOString() })).data,
  avatar: async (id: string, avatarDataUrl: string | null) => (await api.patch<Profile>(`/profiles/${id}`, { avatarDataUrl, updatedAt: new Date().toISOString() })).data,
  cover: async (id: string, coverDataUrl: string | null) => (await api.patch<Profile>(`/profiles/${id}`, { coverDataUrl, updatedAt: new Date().toISOString() })).data,
  preferences: async (id: string, language: Language, theme: Theme) => (await api.patch<Profile>(`/profiles/${id}`, { language, theme, updatedAt: new Date().toISOString() })).data,
};
