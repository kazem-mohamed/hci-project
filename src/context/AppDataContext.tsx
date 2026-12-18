import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { courseApi } from '../api/courses';
import { taskApi } from '../api/tasks';
import { profileApi } from '../api/profiles';
import { apiMessage } from '../api/client';
import { useDemoAuth } from './DemoAuthContext';
import { useToast } from '../components/feedback/Toast';
import type { AcademicTask, Course, CourseInput, Profile, ProfileInput, TaskInput, TaskStatus, Language, Theme } from '../types/domain';

interface AppDataValue {
  courses: Course[];
  tasks: AcademicTask[];
  profile: Profile | null;
  loading: boolean;
  busy: boolean;
  error: string | null;
  notify: (message: string) => void;
  reload: () => Promise<void>;
  createCourse: (input: CourseInput) => Promise<Course>;
  updateCourse: (id: string, input: CourseInput) => Promise<Course>;
  deleteCourse: (id: string) => Promise<void>;
  createTask: (input: TaskInput) => Promise<AcademicTask>;
  updateTask: (id: string, input: TaskInput) => Promise<AcademicTask>;
  deleteTask: (id: string) => Promise<void>;
  setTaskStatus: (id: string, status: TaskStatus) => Promise<void>;
  updateProfile: (input: ProfileInput) => Promise<void>;
  updateAvatar: (dataUrl: string | null) => Promise<void>;
  updateCover: (dataUrl: string | null) => Promise<void>;
  updatePreferences: (language: Language, theme: Theme) => Promise<void>;
}

const AppDataContext = createContext<AppDataValue | null>(null);

export function AppDataProvider({ children }: { children: ReactNode }) {
  const toast = useToast();
  const { account } = useDemoAuth();
  const ownerId = account?.id;
  const [courses, setCourses] = useState<Course[]>([]);
  const [tasks, setTasks] = useState<AcademicTask[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    if (!ownerId) { setCourses([]); setTasks([]); setProfile(null); setLoading(false); return; }
    try {
      const [nextCourses, nextTasks, nextProfile] = await Promise.all([courseApi.list(), taskApi.list(), profileApi.get(ownerId)]);
      setCourses(nextCourses.filter(item => item.ownerId === ownerId || (ownerId === 'profile-student' && !item.ownerId)));
      setTasks(nextTasks.filter(item => item.ownerId === ownerId || (ownerId === 'profile-student' && !item.ownerId)));
      setProfile(nextProfile);
    } catch (cause) {
      setError(apiMessage(cause));
    } finally {
      setLoading(false);
    }
  }, [ownerId]);

  useEffect(() => { void reload(); }, [reload]);

  const mutate = useCallback(async <T,>(action: () => Promise<T>, refresh: () => Promise<void>): Promise<T> => {
    setBusy(true);
    let succeeded = false;
    try {
      const result = await action();
      succeeded = true;
      return result;
    } catch (cause) {
      const message = apiMessage(cause);
      toast.show({ kind: 'error', message });
      throw cause;
    } finally {
      try { await refresh(); } catch (cause) { if (succeeded) toast.show({ kind: 'warning', message: apiMessage(cause) }); }
      setBusy(false);
    }
  }, [toast]);

  const refreshCourses = useCallback(async () => setCourses((await courseApi.list()).filter(item => item.ownerId === ownerId || (ownerId === 'profile-student' && !item.ownerId))), [ownerId]);
  const refreshTasks = useCallback(async () => setTasks((await taskApi.list()).filter(item => item.ownerId === ownerId || (ownerId === 'profile-student' && !item.ownerId))), [ownerId]);

  const createCourse = useCallback((input: CourseInput) => mutate(() => courseApi.create(input, ownerId!), refreshCourses), [mutate, refreshCourses, ownerId]);
  const updateCourse = useCallback((id: string, input: CourseInput) => mutate(() => courseApi.update(id, input), refreshCourses), [mutate, refreshCourses]);
  const deleteCourse = useCallback((id: string) => mutate(async () => {
    const related = tasks.filter(task => task.courseId === id);
    for (const task of related) await taskApi.remove(task.id);
    await courseApi.remove(id);
  }, async () => { await Promise.all([refreshCourses(), refreshTasks()]); }), [mutate, tasks, refreshCourses, refreshTasks]);
  const createTask = useCallback((input: TaskInput) => mutate(() => taskApi.create(input, ownerId!), refreshTasks), [mutate, refreshTasks, ownerId]);
  const updateTask = useCallback((id: string, input: TaskInput) => mutate(() => taskApi.update(id, input), refreshTasks), [mutate, refreshTasks]);
  const deleteTask = useCallback((id: string) => mutate(() => taskApi.remove(id), refreshTasks), [mutate, refreshTasks]);
  const setTaskStatus = useCallback((id: string, status: TaskStatus) => mutate(async () => { await taskApi.setStatus(id, status); }, refreshTasks), [mutate, refreshTasks]);
  const updateProfile = useCallback((input: ProfileInput) => mutate(async () => { setProfile(await profileApi.update(ownerId!, input)); }, async () => {}), [mutate, ownerId]);
  const updateAvatar = useCallback((dataUrl: string | null) => mutate(async () => { setProfile(await profileApi.avatar(ownerId!, dataUrl)); }, async () => {}), [mutate, ownerId]);
  const updateCover = useCallback((dataUrl: string | null) => mutate(async () => { setProfile(await profileApi.cover(ownerId!, dataUrl)); }, async () => {}), [mutate, ownerId]);
  const updatePreferences = useCallback(async (language: Language, theme: Theme) => { if (ownerId) setProfile(await profileApi.preferences(ownerId, language, theme)); }, [ownerId]);

  const value = useMemo<AppDataValue>(() => ({
    courses, tasks, profile, loading, busy, error,
    notify: (message: string) => { toast.show({ kind: 'success', message }); }, reload,
    createCourse, updateCourse, deleteCourse, createTask, updateTask, deleteTask, setTaskStatus, updateProfile, updateAvatar, updateCover, updatePreferences,
  }), [courses, tasks, profile, loading, busy, error, toast, reload, createCourse, updateCourse, deleteCourse, createTask, updateTask, deleteTask, setTaskStatus, updateProfile, updateAvatar, updateCover, updatePreferences]);

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData(): AppDataValue {
  const value = useContext(AppDataContext);
  if (!value) throw new Error('AppDataProvider is missing');
  return value;
}
