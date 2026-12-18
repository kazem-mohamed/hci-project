export type Language = 'en' | 'ar';
export type Theme = 'dark' | 'light';
export type Priority = 'low' | 'medium' | 'high';
export type TaskStatus = 'todo' | 'in_progress' | 'completed';

export interface Course {
  id: string;
  ownerId?: string;
  name: string;
  nameAr?: string;
  code: string;
  instructor: string;
  instructorAr?: string;
  description: string;
  descriptionAr?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AcademicTask {
  id: string;
  ownerId?: string;
  title: string;
  titleAr?: string;
  description: string;
  descriptionAr?: string;
  courseId: string;
  dueDate: string;
  priority: Priority;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Profile {
  id: string;
  name: string;
  nameAr?: string;
  email: string;
  phone?: string;
  university: string;
  universityAr?: string;
  major: string;
  majorAr?: string;
  year: string;
  bio: string;
  bioAr?: string;
  avatarDataUrl?: string | null;
  coverDataUrl?: string | null;
  language: Language;
  theme: Theme;
  updatedAt: string;
}

export type CourseInput = Pick<Course, 'name' | 'code' | 'instructor' | 'description'> & Partial<Pick<Course, 'nameAr' | 'instructorAr' | 'descriptionAr'>>;
export type TaskInput = Pick<AcademicTask, 'title' | 'description' | 'courseId' | 'dueDate' | 'priority' | 'status'> & Partial<Pick<AcademicTask, 'titleAr' | 'descriptionAr'>>;
export type ProfileInput = Pick<Profile, 'name' | 'email' | 'university' | 'major' | 'year' | 'bio'> & Partial<Pick<Profile, 'nameAr' | 'universityAr' | 'majorAr' | 'bioAr' | 'phone'>>;
