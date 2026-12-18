import type { AcademicTask, Course, Language, Profile } from '../types/domain';

export const courseText = (course: Course, field: 'name' | 'instructor' | 'description', language: Language) => language === 'ar' ? course[`${field}Ar`] || course[field] : course[field];
export const taskText = (task: AcademicTask, field: 'title' | 'description', language: Language) => language === 'ar' ? task[`${field}Ar`] || task[field] : task[field];
export const profileText = (profile: Profile, field: 'name' | 'university' | 'major' | 'bio', language: Language) => language === 'ar' ? profile[`${field}Ar`] || profile[field] : profile[field];
