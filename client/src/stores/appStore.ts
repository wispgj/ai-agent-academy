import { reactive } from 'vue';
import type { LessonNote, LessonStep, ProgressData, SettingsData } from '@shared/types';
import { api, type CurriculumSummary } from '@/api/endpoints';

const THEME_STORAGE_KEY = 'ac_theme';

function readLocalTheme(): 'light' | 'dark' {
  const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
  return saved === 'dark' ? 'dark' : 'light';
}

export const appStore = reactive({
  initialized: false,
  loading: false,
  auth: {
    checked: false,
    authenticated: false,
    username: '',
    isDefaultDevCreds: false
  },
  curriculum: null as CurriculumSummary | null,
  progress: {
    completedLessons: [],
    checkedTasks: {},
    quizResults: {},
    lessonSteps: {},
    lastLessonId: 1,
    completionLog: []
  } as ProgressData,
  notes: {} as Record<string, LessonNote>,
  settings: {
    theme: readLocalTheme()
  } as SettingsData,
  toast: {
    visible: false,
    text: '',
    kind: 'info' as 'info' | 'success' | 'error'
  }
});

// 首屏立即应用本地主题，确保登录页同样支持护眼深浅主题
document.documentElement.setAttribute('data-theme', appStore.settings.theme);

let toastTimer: number | null = null;

export function notify(text: string, kind: 'info' | 'success' | 'error' = 'info') {
  appStore.toast.text = text;
  appStore.toast.kind = kind;
  appStore.toast.visible = true;
  if (toastTimer !== null) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    appStore.toast.visible = false;
  }, 2800);
}

export function applyTheme(theme: 'light' | 'dark') {
  document.documentElement.setAttribute('data-theme', theme);
  window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  appStore.settings.theme = theme;
}

export async function checkAuthStatus(): Promise<boolean> {
  const res = await api.getAuthStatus();
  appStore.auth.checked = true;
  if (res.code !== 200 || !res.data) {
    appStore.auth.authenticated = false;
    appStore.auth.username = '';
    return false;
  }
  appStore.auth.authenticated = res.data.authenticated;
  appStore.auth.username = res.data.username ?? '';
  appStore.auth.isDefaultDevCreds = res.data.isDefaultDevCreds;
  return res.data.authenticated;
}

export async function loginWithCredentials(payload: {
  username: string;
  password: string;
  remember: boolean;
}): Promise<{ ok: boolean; message: string }> {
  const res = await api.login(payload);
  if (res.code !== 200 || !res.data) {
    return { ok: false, message: res.message || '账号或密码错误' };
  }
  appStore.auth.checked = true;
  appStore.auth.authenticated = true;
  appStore.auth.username = res.data.username ?? payload.username;
  appStore.auth.isDefaultDevCreds = res.data.isDefaultDevCreds;
  await bootstrapApp();
  return { ok: true, message: '' };
}

export async function logoutSession() {
  const res = await api.logout();
  appStore.auth.authenticated = false;
  appStore.auth.username = '';
  appStore.initialized = false;
  if (res.code !== 200) {
    notify(res.message || '退出登录异常', 'error');
    return;
  }
  notify('已安全退出登录', 'info');
}

export async function bootstrapApp() {
  if (appStore.initialized || !appStore.auth.authenticated) return;
  appStore.loading = true;

  const [curRes, progRes, noteRes, setRes] = await Promise.all([
    api.getCurriculum(),
    api.getProgress(),
    api.getNotes(),
    api.getSettings()
  ]);

  appStore.loading = false;

  if (curRes.code !== 200 || !curRes.data) {
    notify(curRes.message || '加载课程目录失败', 'error');
    return;
  }
  appStore.curriculum = curRes.data;

  if (progRes.code !== 200 || !progRes.data) {
    notify(progRes.message || '加载学习进度失败', 'error');
  } else {
    appStore.progress = progRes.data;
  }

  if (noteRes.code !== 200 || !noteRes.data) {
    notify(noteRes.message || '加载笔记数据失败', 'error');
  } else {
    appStore.notes = noteRes.data;
  }

  if (setRes.code === 200 && setRes.data) {
    appStore.settings = setRes.data;
    applyTheme(setRes.data.theme);
  }

  appStore.initialized = true;
}

export async function toggleTheme() {
  const next = appStore.settings.theme === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  if (!appStore.auth.authenticated) return;
  const res = await api.saveSettings({ theme: next });
  if (res.code !== 200) {
    notify(res.message || '主题保存失败', 'error');
    return;
  }
  if (res.data) appStore.settings = res.data;
}

export async function updateLessonStep(payload: {
  lessonId: number;
  currentStep?: LessonStep;
  confirmStep1?: boolean;
}): Promise<boolean> {
  const res = await api.updateLessonStep(payload);
  if (res.code !== 200 || !res.data) {
    notify(res.message || '更新学习步骤失败', 'error');
    return false;
  }
  appStore.progress = res.data;
  return true;
}

export async function toggleLessonComplete(lessonId: number) {
  const res = await api.toggleComplete(lessonId);
  if (res.code !== 200 || !res.data) {
    notify(res.message || '更新进度失败', 'error');
    return;
  }
  appStore.progress = res.data;
  const done = res.data.completedLessons.includes(lessonId);
  notify(done ? `已标记 L${String(lessonId).padStart(2, '0')} 完成` : '已取消完成标记', 'success');
}

export async function toggleLessonTask(lessonId: number, taskId: string) {
  const res = await api.toggleTask(lessonId, taskId);
  if (res.code !== 200 || !res.data) {
    notify(res.message || '保存清单状态失败', 'error');
    return;
  }
  appStore.progress = res.data;
}

export async function saveLessonNote(
  lessonId: number,
  payload: Omit<LessonNote, 'lessonId' | 'updatedAt'>,
  options?: { silent?: boolean }
) {
  const res = await api.saveNote(lessonId, payload);
  if (res.code !== 200 || !res.data) {
    notify(res.message || '保存笔记失败', 'error');
    return false;
  }
  appStore.notes[String(lessonId)] = res.data;
  if (!options?.silent) {
    notify('笔记已保存', 'success');
  }
  return true;
}
