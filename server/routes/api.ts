import { Router, type Response } from 'express';
import { ALL_LESSONS, CHAPTERS, getCurriculumSummary, getLessonById, PHASES } from '../../shared/curriculum/index';
import { buildAllNotesSummaryMarkdown } from '../../shared/curriculum/notesSummary';
import type { ApiResponse, LessonNote, LessonStep, SettingsData } from '../../shared/types';
import {
  checkLoginRateLimit,
  clearFailedLogins,
  clearSessionCookie,
  createSessionToken,
  getAuthConfig,
  getSessionFromRequest,
  recordFailedLogin,
  requireAuth,
  setSessionCookie,
  verifyCredentials
} from '../auth';
import {
  getNotes,
  getProgress,
  getSettings,
  saveNotes,
  saveProgress,
  saveSettings
} from '../store/jsonStore';

function ok<T>(res: Response, data: T, message = 'ok') {
  const body: ApiResponse<T> = { code: 200, data, message };
  res.json(body);
}

function fail(res: Response, code: number, message: string) {
  const body: ApiResponse<null> = { code, data: null, message };
  res.status(200).json(body);
}

function isValidStep(v: unknown): v is LessonStep {
  return v === 1 || v === 2 || v === 3;
}

export function createApiRouter(): Router {
  const router = Router();

  router.get('/health', (_req, res) => {
    ok(res, { status: 'ok', totalLessons: ALL_LESSONS.length });
  });

  // ===== 鉴权接口 =====
  router.get('/auth/status', (req, res) => {
    const session = getSessionFromRequest(req);
    const cfg = getAuthConfig();
    ok(res, {
      authenticated: Boolean(session),
      username: session?.u ?? null,
      isDefaultDevCreds: cfg.isDefaultDevCreds
    });
  });

  router.post('/auth/login', (req, res) => {
    const ip = String(req.headers['x-forwarded-for'] ?? req.ip ?? 'local').split(',')[0].trim();
    const limit = checkLoginRateLimit(ip);
    if (!limit.allowed) {
      fail(res, 429, `尝试次数过多，请 ${Math.max(1, Math.ceil(limit.retryAfterSec / 60))} 分钟后再试`);
      return;
    }

    const username = String(req.body?.username ?? '').trim();
    const password = String(req.body?.password ?? '');
    const remember = req.body?.remember !== false;

    if (!username || !password) {
      fail(res, 400, '请输入账号和密码');
      return;
    }

    if (!verifyCredentials(username, password)) {
      recordFailedLogin(ip);
      fail(res, 401, '账号或密码错误');
      return;
    }

    clearFailedLogins(ip);
    const ttl = remember ? 7 * 24 * 60 * 60 : 24 * 60 * 60;
    const token = createSessionToken(username, ttl);
    setSessionCookie(req, res, token, remember);
    const cfg = getAuthConfig();
    ok(res, {
      authenticated: true,
      username,
      isDefaultDevCreds: cfg.isDefaultDevCreds
    });
  });

  router.post('/auth/logout', (req, res) => {
    clearSessionCookie(req, res);
    ok(res, { authenticated: false });
  });

  // 保护其余全部业务接口
  router.use(requireAuth);

  // ===== 课程体系（16 章 · 80 课） =====
  router.get('/curriculum', (_req, res) => {
    ok(res, getCurriculumSummary());
  });

  router.get('/curriculum/:id', (req, res) => {
    const id = Number(req.params.id);
    const lesson = getLessonById(id);
    if (!lesson) {
      fail(res, 404, `未找到课程 L${id}`);
      return;
    }
    const chapterMeta = CHAPTERS.find((c) => c.chapter === lesson.chapter);
    const phaseMeta = PHASES.find((p) => p.id === lesson.phase);
    ok(res, { lesson, chapterMeta, phaseMeta, totalLessons: ALL_LESSONS.length });
  });

  // ===== 学习进度与三步走状态持久化 =====
  router.get('/progress', async (_req, res) => {
    const progress = await getProgress();
    ok(res, progress);
  });

  router.post('/progress/visit', async (req, res) => {
    const lessonId = Number(req.body?.lessonId);
    if (!getLessonById(lessonId)) {
      fail(res, 400, '无效的 lessonId');
      return;
    }
    const progress = await getProgress();
    progress.lastLessonId = lessonId;
    await saveProgress(progress);
    ok(res, progress);
  });

  router.post('/progress/step', async (req, res) => {
    const lessonId = Number(req.body?.lessonId);
    if (!getLessonById(lessonId)) {
      fail(res, 400, '无效的 lessonId');
      return;
    }

    const confirmStep1 = Boolean(req.body?.confirmStep1);
    const targetStep = req.body?.currentStep;
    if (targetStep !== undefined && !isValidStep(targetStep)) {
      fail(res, 400, '无效的步骤编号，必须为 1、2 或 3');
      return;
    }

    const progress = await getProgress();
    const key = String(lessonId);
    const now = new Date().toISOString();
    const prev = progress.lessonSteps[key] ?? {
      currentStep: 1 as LessonStep,
      maxUnlockedStep: 1 as LessonStep,
      updatedAt: now
    };

    let maxUnlocked: LessonStep = prev.maxUnlockedStep;
    let step1ConfirmedAt = prev.step1ConfirmedAt;
    let enteredStep3At = prev.enteredStep3At;

    if (confirmStep1) {
      step1ConfirmedAt = step1ConfirmedAt ?? now;
      if (maxUnlocked < 2) maxUnlocked = 2;
    }

    if (progress.quizResults[key] || progress.completedLessons.includes(lessonId)) {
      maxUnlocked = 3;
    }

    const requestedStep: LessonStep = targetStep ?? prev.currentStep;
    if (requestedStep > maxUnlocked) {
      fail(
        res,
        400,
        requestedStep === 2
          ? '请先确认已完成第 1 步知识点理解与本地动手编码'
          : '请先完成第 2 步自测刷题并提交批阅'
      );
      return;
    }

    if (requestedStep === 3) {
      enteredStep3At = enteredStep3At ?? now;
    }

    // 一旦进入过第 3 步，持久化停留记忆保持在 3（前端复习切回 1/2 时不影响下次重开默认落回第 3 步）
    const persistedCurrent: LessonStep = enteredStep3At ? 3 : requestedStep;

    progress.lessonSteps[key] = {
      currentStep: persistedCurrent,
      maxUnlockedStep: maxUnlocked,
      step1ConfirmedAt,
      enteredStep3At,
      updatedAt: now
    };
    progress.lastLessonId = lessonId;

    const saved = await saveProgress(progress);
    ok(res, saved);
  });

  router.post('/progress/toggle-task', async (req, res) => {
    const lessonId = String(req.body?.lessonId ?? '');
    const taskId = String(req.body?.taskId ?? '');
    if (!lessonId || !taskId) {
      fail(res, 400, '缺少 lessonId 或 taskId');
      return;
    }
    const progress = await getProgress();
    const list = new Set(progress.checkedTasks[lessonId] ?? []);
    if (list.has(taskId)) list.delete(taskId);
    else list.add(taskId);
    progress.checkedTasks[lessonId] = Array.from(list);
    await saveProgress(progress);
    ok(res, progress);
  });

  router.post('/progress/toggle-complete', async (req, res) => {
    const lessonId = Number(req.body?.lessonId);
    if (!getLessonById(lessonId)) {
      fail(res, 400, '无效的 lessonId');
      return;
    }
    const progress = await getProgress();
    const key = String(lessonId);
    const now = new Date().toISOString();
    const exists = progress.completedLessons.includes(lessonId);

    if (exists) {
      progress.completedLessons = progress.completedLessons.filter((id) => id !== lessonId);
    } else {
      progress.completedLessons = [...progress.completedLessons, lessonId].sort((a, b) => a - b);
      progress.completionLog.unshift({ lessonId, completedAt: now });
      const prevStep = progress.lessonSteps[key];
      progress.lessonSteps[key] = {
        currentStep: 3,
        maxUnlockedStep: 3,
        step1ConfirmedAt: prevStep?.step1ConfirmedAt ?? now,
        enteredStep3At: prevStep?.enteredStep3At ?? now,
        updatedAt: now
      };
    }

    progress.lastLessonId = lessonId;
    const saved = await saveProgress(progress);
    ok(res, saved);
  });

  router.post('/progress/quiz', async (req, res) => {
    const lessonId = Number(req.body?.lessonId);
    const answers = (req.body?.answers ?? {}) as Record<string, number>;
    const lesson = getLessonById(lessonId);
    if (!lesson) {
      fail(res, 400, '无效的 lessonId');
      return;
    }
    let score = 0;
    for (const q of lesson.quizzes) {
      if (answers[q.id] === q.answerIndex) score++;
    }
    const now = new Date().toISOString();
    const key = String(lessonId);
    const progress = await getProgress();
    progress.quizResults[key] = {
      answers,
      score,
      total: lesson.quizzes.length,
      submittedAt: now
    };

    const prevStep = progress.lessonSteps[key];
    progress.lessonSteps[key] = {
      currentStep: prevStep?.enteredStep3At ? 3 : 2,
      maxUnlockedStep: 3,
      step1ConfirmedAt: prevStep?.step1ConfirmedAt ?? now,
      enteredStep3At: prevStep?.enteredStep3At,
      updatedAt: now
    };

    const saved = await saveProgress(progress);
    ok(res, { progress: saved, result: saved.quizResults[key] });
  });

  // ===== 学习笔记、踩坑日志与按章汇总导出 =====
  router.get('/notes', async (_req, res) => {
    const notes = await getNotes();
    ok(res, notes);
  });

  router.post('/notes/:lessonId', async (req, res) => {
    const lessonId = Number(req.params.lessonId);
    if (!getLessonById(lessonId)) {
      fail(res, 400, '无效的 lessonId');
      return;
    }
    const notes = await getNotes();
    const note: LessonNote = {
      lessonId,
      doneToday: String(req.body?.doneToday ?? ''),
      pitfallFound: String(req.body?.pitfallFound ?? ''),
      nextStep: String(req.body?.nextStep ?? ''),
      markdown: String(req.body?.markdown ?? ''),
      tags: Array.isArray(req.body?.tags) ? req.body.tags.map(String) : [],
      updatedAt: new Date().toISOString()
    };
    notes[String(lessonId)] = note;
    await saveNotes(notes);
    ok(res, note);
  });

  router.get('/notes/export/markdown', async (_req, res) => {
    const notes = await getNotes();
    const { content } = buildAllNotesSummaryMarkdown({
      notes,
      lessons: ALL_LESSONS,
      chapters: CHAPTERS
    });
    ok(res, { filename: 'my-ai-agent-pitfalls-handbook.md', content });
  });

  // ===== 主题偏好配置 =====
  router.get('/settings', async (_req, res) => {
    const settings = await getSettings();
    ok(res, settings);
  });

  router.post('/settings', async (req, res) => {
    const current = await getSettings();
    const next: SettingsData = {
      theme: req.body?.theme === 'dark' ? 'dark' : req.body?.theme === 'light' ? 'light' : current.theme
    };
    const saved = await saveSettings(next);
    ok(res, saved);
  });

  return router;
}
