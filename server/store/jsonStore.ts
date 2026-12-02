import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { LessonNote, LessonStep, LessonStepProgress, ProgressData, SettingsData } from '../../shared/types';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DATA_DIR = path.resolve(__dirname, '../../data');

const DEFAULT_PROGRESS: ProgressData = {
  completedLessons: [],
  checkedTasks: {},
  quizResults: {},
  lessonSteps: {},
  lastLessonId: 1,
  completionLog: []
};

const DEFAULT_SETTINGS: SettingsData = {
  theme: 'light'
};

async function ensureDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function readJson<T>(filename: string, fallback: T): Promise<T> {
  await ensureDir();
  const fullPath = path.join(DATA_DIR, filename);
  return fs
    .readFile(fullPath, 'utf-8')
    .then((raw) => JSON.parse(raw) as T)
    .catch(async () => {
      await writeJson(filename, fallback);
      return structuredClone(fallback);
    });
}

async function writeJson<T>(filename: string, data: T): Promise<void> {
  await ensureDir();
  const fullPath = path.join(DATA_DIR, filename);
  const tmpPath = `${fullPath}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  await fs.rename(tmpPath, fullPath);
}

function clampStep(val: unknown, fallback: LessonStep = 1): LessonStep {
  if (val === 3) return 3;
  if (val === 2) return 2;
  if (val === 1) return 1;
  return fallback;
}

/**
 * 向后兼容旧版 progress.json：
 * 1. 自动补齐缺失的 lessonSteps 字段；
 * 2. 对旧数据中已完成或已做过自测的课程，自动推导合理的三步解锁与停留状态，避免丢失进度或被重新锁定。
 */
export function normalizeProgress(raw: Partial<ProgressData> | null | undefined): ProgressData {
  const completedLessons = Array.isArray(raw?.completedLessons)
    ? Array.from(new Set(raw.completedLessons.filter((n): n is number => typeof n === 'number'))).sort((a, b) => a - b)
    : [];
  const checkedTasks = raw?.checkedTasks && typeof raw.checkedTasks === 'object' ? { ...raw.checkedTasks } : {};
  const quizResults = raw?.quizResults && typeof raw.quizResults === 'object' ? { ...raw.quizResults } : {};
  const completionLog = Array.isArray(raw?.completionLog) ? [...raw.completionLog] : [];
  const lastLessonId = typeof raw?.lastLessonId === 'number' && raw.lastLessonId >= 1 ? raw.lastLessonId : 1;

  const lessonSteps: Record<string, LessonStepProgress> = {};
  const rawSteps = raw?.lessonSteps && typeof raw.lessonSteps === 'object' ? raw.lessonSteps : {};

  for (const [key, item] of Object.entries(rawSteps)) {
    if (!item || typeof item !== 'object') continue;
    const maxUnlocked = clampStep(item.maxUnlockedStep, 1);
    const current = clampStep(item.currentStep, 1);
    lessonSteps[key] = {
      currentStep: current > maxUnlocked ? maxUnlocked : current,
      maxUnlockedStep: maxUnlocked,
      step1ConfirmedAt: typeof item.step1ConfirmedAt === 'string' ? item.step1ConfirmedAt : undefined,
      enteredStep3At: typeof item.enteredStep3At === 'string' ? item.enteredStep3At : undefined,
      updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : new Date().toISOString()
    };
  }

  const completionTimeMap = new Map<number, string>();
  for (const entry of completionLog) {
    if (entry && typeof entry.lessonId === 'number' && !completionTimeMap.has(entry.lessonId)) {
      completionTimeMap.set(entry.lessonId, entry.completedAt);
    }
  }

  // 旧数据回填：已完成的课默认解锁全部 3 步并停留在第 3 步
  for (const lessonId of completedLessons) {
    const key = String(lessonId);
    const ts = completionTimeMap.get(lessonId) ?? new Date().toISOString();
    const existing = lessonSteps[key];
    if (!existing) {
      lessonSteps[key] = {
        currentStep: 3,
        maxUnlockedStep: 3,
        step1ConfirmedAt: ts,
        enteredStep3At: ts,
        updatedAt: ts
      };
    } else if (existing.maxUnlockedStep < 3 || !existing.enteredStep3At) {
      lessonSteps[key] = {
        ...existing,
        currentStep: 3,
        maxUnlockedStep: 3,
        enteredStep3At: existing.enteredStep3At ?? ts
      };
    }
  }

  // 旧数据回填：已提交过自测题但尚未标记完成的课，自动解锁到第 3 步
  for (const [key, quiz] of Object.entries(quizResults)) {
    if (!quiz || typeof quiz !== 'object') continue;
    const ts = typeof quiz.submittedAt === 'string' ? quiz.submittedAt : new Date().toISOString();
    const existing = lessonSteps[key];
    if (!existing) {
      lessonSteps[key] = {
        currentStep: 2,
        maxUnlockedStep: 3,
        step1ConfirmedAt: ts,
        updatedAt: ts
      };
    } else if (existing.maxUnlockedStep < 3) {
      lessonSteps[key] = {
        ...existing,
        maxUnlockedStep: 3
      };
    }
  }

  return {
    completedLessons,
    checkedTasks,
    quizResults,
    lessonSteps,
    lastLessonId,
    completionLog
  };
}

export async function getProgress(): Promise<ProgressData> {
  const data = await readJson<Partial<ProgressData>>('progress.json', DEFAULT_PROGRESS);
  return normalizeProgress(data);
}

export async function saveProgress(data: ProgressData): Promise<ProgressData> {
  const normalized = normalizeProgress(data);
  await writeJson('progress.json', normalized);
  return normalized;
}

export async function getNotes(): Promise<Record<string, LessonNote>> {
  return readJson<Record<string, LessonNote>>('notes.json', {});
}

export async function saveNotes(notes: Record<string, LessonNote>): Promise<Record<string, LessonNote>> {
  await writeJson('notes.json', notes);
  return notes;
}

export async function getSettings(): Promise<SettingsData> {
  const data = await readJson<Partial<SettingsData>>('settings.json', DEFAULT_SETTINGS);
  return {
    theme: data?.theme === 'dark' ? 'dark' : 'light'
  };
}

export async function saveSettings(settings: SettingsData): Promise<SettingsData> {
  const clean: SettingsData = {
    theme: settings.theme === 'dark' ? 'dark' : 'light'
  };
  await writeJson('settings.json', clean);
  return clean;
}
