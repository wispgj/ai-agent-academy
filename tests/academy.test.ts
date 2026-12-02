import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_LESSONS,
  CHAPTERS,
  getCurriculumSummary,
  getLessonById,
  PHASES,
  resolveLessonPracticeGuide
} from '../shared/curriculum/index';
import { buildDynamicCoachPrompt } from '../shared/curriculum/coachPromptBuilder';
import { buildAllNotesSummaryMarkdown, buildSingleLessonNoteMarkdown } from '../shared/curriculum/notesSummary';
import { normalizeProgress } from '../server/store/jsonStore';
import {
  checkLoginRateLimit,
  clearFailedLogins,
  createSessionToken,
  parseCookieHeader,
  recordFailedLogin,
  verifyCredentials,
  verifySessionToken
} from '../server/auth';
import type { LessonNote } from '../shared/types';

test('16 chapters / 80 lessons curriculum integrity check', () => {
  assert.equal(PHASES.length, 4);
  assert.equal(CHAPTERS.length, 16);
  assert.equal(ALL_LESSONS.length, 80);

  const summary = getCurriculumSummary();
  assert.equal(summary.chapters.length, 16);
  assert.equal(summary.lessons.length, 80);

  for (let i = 1; i <= 80; i++) {
    const lesson = getLessonById(i);
    assert.ok(lesson, `Lesson ${i} should exist`);
    assert.equal(lesson.code, `L${String(i).padStart(2, '0')}`);
    assert.ok(lesson.chapter >= 1 && lesson.chapter <= 16, `Lesson ${i} chapter out of range`);
    assert.ok(lesson.title.length >= 4, `Lesson ${i} title too short`);
    assert.ok(lesson.tinyProblem.length >= 10, `Lesson ${i} tinyProblem missing`);
    assert.ok(lesson.concept.keyPoints.length >= 3, `Lesson ${i} needs >= 3 keyPoints`);
    assert.ok(lesson.concept.diagramSteps.length >= 4, `Lesson ${i} needs >= 4 diagramSteps`);
    assert.ok(lesson.concept.codeSnippet.code.length >= 20, `Lesson ${i} codeSnippet too short`);
    assert.ok(lesson.tasks.length >= 3, `Lesson ${i} needs >= 3 tasks`);
    assert.ok(lesson.quizzes.length >= 2, `Lesson ${i} needs >= 2 quizzes`);
    for (const q of lesson.quizzes) {
      assert.ok(q.answerIndex >= 0 && q.answerIndex < q.options.length, `Lesson ${i} quiz ${q.id} invalid answerIndex`);
    }
    assert.ok(lesson.coachPrompt.length >= 20, `Lesson ${i} coachPrompt missing`);

    const practice = resolveLessonPracticeGuide(lesson);
    assert.equal(practice.repoName, 'ai-agent-practice');
    assert.ok(practice.filePath.startsWith(`lessons/phase${lesson.phase}/`), `Lesson ${i} practice path format`);
    assert.ok(practice.runCommand.length >= 6, `Lesson ${i} runCommand missing`);
  }
});

test('legacy progress.json backward compatibility normalization', () => {
  // 模拟旧版 progress.json（无 lessonSteps 字段，但已完成 L01、已做过 L02 自测）
  const legacy = {
    completedLessons: [1],
    checkedTasks: { '1': ['t1', 't2'] },
    quizResults: {
      '2': {
        answers: { q1: 1, q2: 0 },
        score: 2,
        total: 2,
        submittedAt: '2026-12-01T10:00:00.000Z'
      }
    },
    lastLessonId: 2,
    completionLog: [{ lessonId: 1, completedAt: '2026-12-01T09:00:00.000Z' }]
  };

  const normalized = normalizeProgress(legacy);
  assert.deepEqual(normalized.completedLessons, [1]);
  assert.deepEqual(normalized.checkedTasks['1'], ['t1', 't2']);

  // 已完成的 L01 应自动解锁 3 步并默认停留第 3 步
  assert.equal(normalized.lessonSteps['1']?.maxUnlockedStep, 3);
  assert.equal(normalized.lessonSteps['1']?.currentStep, 3);
  assert.ok(normalized.lessonSteps['1']?.enteredStep3At);

  // 已提交自测的 L02 应自动解锁第 3 步，不丢失刷题记录
  assert.equal(normalized.lessonSteps['2']?.maxUnlockedStep, 3);
  assert.equal(normalized.quizResults['2']?.score, 2);
});

test('dynamic coach prompt injects chapter, practice path, and wrong quiz diagnosis', () => {
  const lesson = getLessonById(1)!;
  const chapterMeta = CHAPTERS.find((c) => c.chapter === lesson.chapter);

  // 存在 1 道错题的场景
  const wrongRun = buildDynamicCoachPrompt({
    lesson,
    chapterMeta,
    quizResult: {
      answers: { q1: 0, q2: 1 }, // q1 选错（正确为 1），q2 选对
      score: 1,
      total: 2,
      submittedAt: '2026-12-02T12:00:00.000Z'
    }
  });
  assert.equal(wrongRun.wrongQuizzes.length, 1);
  assert.match(wrongRun.prompt, /第 1 章/);
  assert.match(wrongRun.prompt, /lessons\/phase1\/L01-hello-llm\.ts/);
  assert.match(wrongRun.prompt, /我误选了：A\./);
  assert.match(wrongRun.prompt, /正确答案：B\./);

  // 全对场景
  const perfectRun = buildDynamicCoachPrompt({
    lesson,
    chapterMeta,
    quizResult: {
      answers: { q1: 1, q2: 1 },
      score: 2,
      total: 2,
      submittedAt: '2026-12-02T12:05:00.000Z'
    }
  });
  assert.equal(perfectRun.wrongQuizzes.length, 0);
  assert.match(perfectRun.prompt, /自测全对（2\/2）/);
});

test('notes summary markdown groups by chapter and formats single lesson note', () => {
  const notes: Record<string, LessonNote> = {
    '1': {
      lessonId: 1,
      doneToday: '跑通 L01 原生 fetch 请求',
      pitfallFound: '忘记检查 res.ok',
      nextStep: '继续 L02',
      markdown: '记录了 Token 统计要点',
      tags: ['上下文'],
      updatedAt: '2026-12-02T12:00:00.000Z'
    },
    '6': {
      lessonId: 6,
      doneToday: '手写 ReAct while 循环',
      pitfallFound: '未加 maxSteps 上限',
      nextStep: '',
      markdown: '',
      tags: ['死循环'],
      updatedAt: '2026-12-02T13:00:00.000Z'
    }
  };

  const single = buildSingleLessonNoteMarkdown(notes['1'], getLessonById(1), CHAPTERS[0]);
  assert.match(single, /L01 · 调通 OpenAI 兼容 API/);
  assert.match(single, /忘记检查 res\.ok/);

  const summary = buildAllNotesSummaryMarkdown({
    notes,
    lessons: ALL_LESSONS,
    chapters: CHAPTERS
  });
  assert.equal(summary.count, 2);
  assert.match(summary.content, /## 第 1 章/);
  assert.match(summary.content, /## 第 2 章/);
  assert.match(summary.content, /### L01/);
  assert.match(summary.content, /### L06/);
});

test('server auth: credentials, signed session token, cookie parse, and rate limit', () => {
  assert.equal(verifyCredentials('admin', 'agentcraft'), true);
  assert.equal(verifyCredentials('admin', 'wrong-pass'), false);
  assert.equal(verifyCredentials('hacker', 'agentcraft'), false);

  const token = createSessionToken('admin', 3600);
  const verified = verifySessionToken(token);
  assert.ok(verified);
  assert.equal(verified.u, 'admin');

  // 篡改签名必须被拒
  assert.equal(verifySessionToken(`${token}x`), null);

  // 过期 Token 必须被拒
  const expired = createSessionToken('admin', -10);
  assert.equal(verifySessionToken(expired), null);

  const cookies = parseCookieHeader(`foo=1; ac_session=${encodeURIComponent(token)}`);
  assert.equal(cookies.ac_session, token);

  const testIp = '10.0.0.99';
  clearFailedLogins(testIp);
  for (let i = 0; i < 10; i++) recordFailedLogin(testIp);
  assert.equal(checkLoginRateLimit(testIp).allowed, false);
  clearFailedLogins(testIp);
  assert.equal(checkLoginRateLimit(testIp).allowed, true);
});
