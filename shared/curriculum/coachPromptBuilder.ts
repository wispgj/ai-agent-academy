import type {
  ChapterMeta,
  Lesson,
  LessonPracticeGuide,
  LessonQuiz,
  QuizSubmission
} from '../types';

export interface WrongQuizDetail {
  quiz: LessonQuiz;
  chosenIndex: number;
}

export interface DynamicCoachPromptResult {
  prompt: string;
  practice: LessonPracticeGuide;
  wrongQuizzes: WrongQuizDetail[];
  quizScoreSummary: string;
}

function deriveSlug(filename: string): string {
  const base = filename.split('/').pop() ?? 'exercise';
  const withoutExt = base.replace(/\.[^.]+$/, '');
  const cleaned = withoutExt
    .replace(/^day\d+-/i, '')
    .replace(/^l\d+-/i, '')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
  return cleaned || 'exercise';
}

export function resolveLessonPracticeGuide(lesson: Lesson): LessonPracticeGuide {
  if (lesson.practice) {
    return lesson.practice;
  }

  const slug = deriveSlug(lesson.concept.codeSnippet.filename);
  const lang = lesson.concept.codeSnippet.language;

  if (lesson.phase === 4 && lang === 'py') {
    const filePath = `lessons/phase4/${lesson.code}-${slug}.py`;
    return {
      repoName: 'ai-agent-practice',
      filePath,
      runCommand: `uv run python ${filePath}`
    };
  }

  if (lang === 'yaml' || lang === 'bash' || lang === 'json') {
    const ext = lang === 'bash' ? 'sh' : lang;
    const filePath = `lessons/phase${lesson.phase}/${lesson.code}-${slug}.${ext}`;
    return {
      repoName: 'ai-agent-practice',
      filePath,
      runCommand: `npm run lesson ${lesson.code}`
    };
  }

  const filePath = `lessons/phase${lesson.phase}/${lesson.code}-${slug}.ts`;
  return {
    repoName: 'ai-agent-practice',
    filePath,
    runCommand: `npm run lesson ${lesson.code}`
  };
}

export function buildDynamicCoachPrompt(params: {
  lesson: Lesson;
  chapterMeta?: ChapterMeta;
  quizResult?: QuizSubmission;
}): DynamicCoachPromptResult {
  const { lesson, chapterMeta, quizResult } = params;
  const practice = resolveLessonPracticeGuide(lesson);

  const wrongQuizzes: WrongQuizDetail[] = [];
  if (quizResult) {
    for (const q of lesson.quizzes) {
      const chosen = quizResult.answers[q.id];
      if (typeof chosen === 'number' && chosen !== q.answerIndex) {
        wrongQuizzes.push({ quiz: q, chosenIndex: chosen });
      }
    }
  }

  const quizScoreSummary = quizResult
    ? wrongQuizzes.length > 0
      ? `第 2 步自测得分 ${quizResult.score}/${quizResult.total}（存在 ${wrongQuizzes.length} 道错题）`
      : `第 2 步自测全对（${quizResult.score}/${quizResult.total}）`
    : '尚未提交自测';

  const lines: string[] = [
    '你现在是我的本地 Coding Agent 工程陪练导师（适用于 AGY / Claude Code / Codex）。请结合我当前的学习上下文，在我本地练习仓库中带我做深度 Code Review 与针对性强化训练：',
    '',
    '## 一、当前学习进度',
    `- **所属章节**：${chapterMeta ? chapterMeta.title : `第 ${lesson.chapter} 章`}`,
    `- **当前课程**：${lesson.code}《${lesson.title}》`,
    `- **本课目标**：${lesson.tinyProblem}`,
    `- **本地练习仓库**：\`${practice.repoName}\``,
    `- **目标代码文件**：\`${practice.filePath}\``,
    `- **推荐运行命令**：\`${practice.runCommand}\``,
    '',
    '## 二、本课核心知识点',
    ...lesson.concept.keyPoints.map((pt, idx) => `${idx + 1}. ${pt}`),
    '',
    '## 三、第 2 步自测刷题诊断',
    `- **刷题结果**：${quizScoreSummary}`
  ];

  if (wrongQuizzes.length > 0) {
    lines.push('- **以下是我刚刚答错的题目 / 薄弱点，请你优先针对这些盲区展开追问与改代码演练**：');
    wrongQuizzes.forEach(({ quiz, chosenIndex }, idx) => {
      const chosenLetter = String.fromCharCode(65 + chosenIndex);
      const correctLetter = String.fromCharCode(65 + quiz.answerIndex);
      const chosenText = quiz.options[chosenIndex] ?? '未作答';
      const correctText = quiz.options[quiz.answerIndex] ?? '';
      lines.push(
        `  ${idx + 1}. **题目**：${quiz.question}`,
        `     - 我误选了：${chosenLetter}. ${chosenText}`,
        `     - 正确答案：${correctLetter}. ${correctText}`,
        `     - 核心解析：${quiz.explanation}`
      );
    });
  } else if (quizResult) {
    lines.push('- **加练方向**：基础概念已过关，请跳过常规概念复述，直接围绕边界异常、生产可靠性与代码设计细节向我发起高阶 Code Review 与追问。');
  }

  lines.push(
    '',
    '## 四、本课专项陪练要求',
    `请先读取我本地的 \`${practice.filePath}\`（若我还没贴路径或文件位置略有差异，请先帮我定位），不要直接替我改完整个文件，而是按以下节奏引导我：`,
    lesson.coachPrompt.trim()
  );

  return {
    prompt: lines.join('\n'),
    practice,
    wrongQuizzes,
    quizScoreSummary
  };
}
