import type {
  ChapterMeta,
  Lesson,
  LessonNote,
  LessonStep,
  PhaseMeta,
  ProgressData,
  QuizSubmission,
  SettingsData
} from '@shared/types';
import { requestJson } from './http';

export interface LessonListItem {
  id: number;
  code: string;
  chapter: number;
  phase: 1 | 2 | 3 | 4;
  langTag: 'JS/TS' | 'Python' | '架构通用';
  title: string;
  tinyProblem: string;
  estimatedMinutes: number;
  jdMapping: string[];
}

export interface CurriculumSummary {
  phases: PhaseMeta[];
  chapters: ChapterMeta[];
  lessons: LessonListItem[];
}

export interface AuthStatus {
  authenticated: boolean;
  username: string | null;
  isDefaultDevCreds: boolean;
}

export const api = {
  getAuthStatus: () => requestJson<AuthStatus>('/api/auth/status'),
  login: (payload: { username: string; password: string; remember: boolean }) =>
    requestJson<AuthStatus>('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => requestJson<{ authenticated: boolean }>('/api/auth/logout', { method: 'POST' }),

  getCurriculum: () => requestJson<CurriculumSummary>('/api/curriculum'),
  getLesson: (id: number) =>
    requestJson<{ lesson: Lesson; chapterMeta?: ChapterMeta; phaseMeta?: PhaseMeta; totalLessons: number }>(
      `/api/curriculum/${id}`
    ),

  getProgress: () => requestJson<ProgressData>('/api/progress'),
  visitLesson: (lessonId: number) =>
    requestJson<ProgressData>('/api/progress/visit', { method: 'POST', body: JSON.stringify({ lessonId }) }),
  updateLessonStep: (payload: { lessonId: number; currentStep?: LessonStep; confirmStep1?: boolean }) =>
    requestJson<ProgressData>('/api/progress/step', { method: 'POST', body: JSON.stringify(payload) }),
  toggleTask: (lessonId: number, taskId: string) =>
    requestJson<ProgressData>('/api/progress/toggle-task', { method: 'POST', body: JSON.stringify({ lessonId, taskId }) }),
  toggleComplete: (lessonId: number) =>
    requestJson<ProgressData>('/api/progress/toggle-complete', { method: 'POST', body: JSON.stringify({ lessonId }) }),
  submitQuiz: (lessonId: number, answers: Record<string, number>) =>
    requestJson<{ progress: ProgressData; result: QuizSubmission }>('/api/progress/quiz', {
      method: 'POST',
      body: JSON.stringify({ lessonId, answers })
    }),

  getNotes: () => requestJson<Record<string, LessonNote>>('/api/notes'),
  saveNote: (lessonId: number, note: Omit<LessonNote, 'lessonId' | 'updatedAt'>) =>
    requestJson<LessonNote>(`/api/notes/${lessonId}`, { method: 'POST', body: JSON.stringify(note) }),
  exportNotesMarkdown: () => requestJson<{ filename: string; content: string }>('/api/notes/export/markdown'),

  getSettings: () => requestJson<SettingsData>('/api/settings'),
  saveSettings: (payload: Partial<SettingsData>) =>
    requestJson<SettingsData>('/api/settings', { method: 'POST', body: JSON.stringify(payload) })
};
