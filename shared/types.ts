export interface ApiResponse<T> {
  code: number;
  data: T | null;
  message: string;
}

export type PhaseId = 1 | 2 | 3 | 4;
export type LangTag = 'JS/TS' | 'Python' | '架构通用';
export type LessonStep = 1 | 2 | 3;

export interface DiagramStep {
  label: string;
  detail: string;
  type: 'user' | 'llm' | 'tool' | 'guard' | 'output';
}

export interface LessonTask {
  id: string;
  text: string;
  hint?: string;
}

export interface LessonQuiz {
  id: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface LessonPracticeGuide {
  repoName: string;
  filePath: string;
  runCommand: string;
}

export interface Lesson {
  id: number; // 1 ~ 80
  code: string; // L01 ~ L80
  chapter: number; // 1 ~ 16
  phase: PhaseId;
  langTag: LangTag;
  title: string;
  tinyProblem: string;
  estimatedMinutes: number;
  jdMapping: string[];
  concept: {
    summary: string;
    keyPoints: string[];
    diagramSteps: DiagramStep[];
    codeSnippet: {
      filename: string;
      language: 'ts' | 'py' | 'json' | 'yaml' | 'bash';
      caption: string;
      code: string;
    };
    pitfallWarning: string;
  };
  practice?: LessonPracticeGuide;
  tasks: LessonTask[];
  acceptanceCriteria: string[];
  quizzes: LessonQuiz[];
  coachPrompt: string;
}

export interface PhaseMeta {
  id: PhaseId;
  title: string;
  subtitle: string;
  chaptersLabel: string;
  langLabel: string;
  description: string;
  accentColor: string;
}

export interface ChapterMeta {
  chapter: number;
  phase: PhaseId;
  title: string;
  goal: string;
  langTag: LangTag;
}

export interface QuizSubmission {
  answers: Record<string, number>;
  score: number;
  total: number;
  submittedAt: string;
}

export interface LessonStepProgress {
  currentStep: LessonStep;
  maxUnlockedStep: LessonStep;
  step1ConfirmedAt?: string;
  enteredStep3At?: string;
  updatedAt: string;
}

export interface ProgressData {
  completedLessons: number[];
  checkedTasks: Record<string, string[]>; // lessonId string -> taskId[]
  quizResults: Record<string, QuizSubmission>;
  lessonSteps: Record<string, LessonStepProgress>; // lessonId string -> step state
  lastLessonId: number;
  completionLog: { lessonId: number; completedAt: string }[];
}

export interface LessonNote {
  lessonId: number;
  doneToday: string;
  pitfallFound: string;
  nextStep: string;
  markdown: string;
  tags: string[];
  updatedAt: string;
}

export interface SettingsData {
  theme: 'light' | 'dark';
}
