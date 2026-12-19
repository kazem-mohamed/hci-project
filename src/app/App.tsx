import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppDataProvider } from '../context/AppDataContext';
import { PreferencesProvider } from '../context/PreferencesContext';
import { AppShell } from './AppShell';
import { SiteShell } from './SiteShell';
import { StandaloneCoursesPage, StandaloneCourseDetailPage, StandaloneTasksPage, StandaloneTaskDetailPage, StandaloneSearchPage, StandaloneProfilePage, StandaloneSettingsPage } from '../features/landing/StandalonePages';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { CoursesPage, CourseDetailPage } from '../features/courses/CoursePages';
import { TasksPage, TaskDetailPage } from '../features/tasks/TaskPages';
import { ProfilePage } from '../features/profile/ProfilePage';
import { SettingsPage } from '../features/profile/SettingsPage';
import { DesignSystemPage } from '../features/design-system/DesignSystemPage';
import { SearchPage } from '../features/search/SearchPage';
import { LandingPage } from '../features/landing/LandingPage';
import { NotFoundPage } from '../features/not-found/NotFoundPage';
import { DemoAuthProvider } from '../context/DemoAuthContext';
import { AuthGate } from '../features/auth/AuthGate';
import { AuthPage } from '../features/auth/AuthPage';
import { ToastProvider } from '../components/feedback/Toast';

export function App() {
  return <DemoAuthProvider><ToastProvider><AppDataProvider><PreferencesProvider><BrowserRouter><Routes><Route index element={<LandingPage />} /><Route path="login" element={<AuthPage mode="login" />} /><Route path="signup" element={<AuthPage mode="signup" />} /><Route element={<AuthGate />}><Route element={<AppShell />}><Route path="dashboard" element={<DashboardPage />} /><Route path="courses" element={<CoursesPage />} /><Route path="courses/:courseId" element={<CourseDetailPage />} /><Route path="tasks" element={<TasksPage />} /><Route path="tasks/:taskId" element={<TaskDetailPage />} /><Route path="search" element={<SearchPage />} /><Route path="profile" element={<ProfilePage />} /><Route path="settings" element={<SettingsPage />} /><Route path="design-system" element={<DesignSystemPage />} /></Route><Route path="explore" element={<SiteShell />}><Route path="courses" element={<StandaloneCoursesPage />} /><Route path="courses/:courseId" element={<StandaloneCourseDetailPage />} /><Route path="tasks" element={<StandaloneTasksPage />} /><Route path="tasks/:taskId" element={<StandaloneTaskDetailPage />} /><Route path="search" element={<StandaloneSearchPage />} /><Route path="profile" element={<StandaloneProfilePage />} /><Route path="settings" element={<StandaloneSettingsPage />} /></Route></Route><Route element={<AppShell />}><Route path="*" element={<NotFoundPage />} /></Route></Routes></BrowserRouter></PreferencesProvider></AppDataProvider></ToastProvider></DemoAuthProvider>;
}
