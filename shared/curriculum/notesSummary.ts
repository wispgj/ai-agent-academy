import type { ChapterMeta, Lesson, LessonNote } from '../types';

export function hasNoteContent(note: LessonNote | undefined): boolean {
  if (!note) return false;
  return Boolean(
    note.doneToday.trim() ||
      note.pitfallFound.trim() ||
      note.nextStep.trim() ||
      note.markdown.trim()
  );
}

export function buildSingleLessonNoteMarkdown(
  note: LessonNote,
  lesson?: Pick<Lesson, 'code' | 'title' | 'chapter'>,
  chapterMeta?: Pick<ChapterMeta, 'title'>
): string {
  const title = lesson ? `${lesson.code} · ${lesson.title}` : `L${String(note.lessonId).padStart(2, '0')}`;
  const lines: string[] = [`# ${title}`, ''];

  if (chapterMeta) {
    lines.push(`> 所属章节：${chapterMeta.title}`);
  }
  if (note.updatedAt) {
    lines.push(`> 最近更新：${new Date(note.updatedAt).toLocaleString('zh-CN')}`);
  }
  if (note.tags.length) {
    lines.push(`> 标签：${note.tags.map((t) => `\`#${t}\``).join(' ')}`);
  }
  lines.push('');

  if (note.doneToday.trim()) lines.push(`- **本次跑通**：${note.doneToday.trim()}`);
  if (note.pitfallFound.trim()) lines.push(`- **踩过的坑**：${note.pitfallFound.trim()}`);
  if (note.nextStep.trim()) lines.push(`- **下一步**：${note.nextStep.trim()}`);
  if (note.markdown.trim()) {
    lines.push('', '### 详细复盘与笔记', '', note.markdown.trim());
  }

  return lines.join('\n');
}

export function buildAllNotesSummaryMarkdown(params: {
  notes: Record<string, LessonNote>;
  lessons: Array<Pick<Lesson, 'id' | 'code' | 'title' | 'chapter'>>;
  chapters: Array<Pick<ChapterMeta, 'chapter' | 'title'>>;
}): { content: string; count: number } {
  const lessonMap = new Map(params.lessons.map((l) => [l.id, l]));
  const chapterMap = new Map(params.chapters.map((c) => [c.chapter, c]));

  const entries = Object.values(params.notes)
    .filter((n) => hasNoteContent(n))
    .sort((a, b) => a.lessonId - b.lessonId);

  const lines: string[] = [
    '# 个人 AI Agent 学习笔记与踩坑手册',
    '',
    `> 汇总时间：${new Date().toLocaleString('zh-CN')} · 共收录 ${entries.length} 节学习笔记与复盘`,
    ''
  ];

  if (!entries.length) {
    lines.push('暂无已保存的笔记与踩坑记录。');
    return { content: lines.join('\n'), count: 0 };
  }

  // 按章节分组汇总
  const grouped = new Map<number, LessonNote[]>();
  for (const note of entries) {
    const chapter = lessonMap.get(note.lessonId)?.chapter ?? 0;
    const list = grouped.get(chapter) ?? [];
    list.push(note);
    grouped.set(chapter, list);
  }

  const sortedChapters = Array.from(grouped.keys()).sort((a, b) => a - b);

  for (const ch of sortedChapters) {
    const chMeta = chapterMap.get(ch);
    lines.push(`## ${chMeta ? chMeta.title : `第 ${ch} 章`}`, '');
    const list = grouped.get(ch) ?? [];
    for (const n of list) {
      const lesson = lessonMap.get(n.lessonId);
      lines.push(`### ${lesson ? `${lesson.code} · ${lesson.title}` : `L${String(n.lessonId).padStart(2, '0')}`}`);
      if (n.tags.length) lines.push(`标签：${n.tags.map((t) => `\`#${t}\``).join(' ')}`);
      if (n.doneToday.trim()) lines.push(`- **本次跑通**：${n.doneToday.trim()}`);
      if (n.pitfallFound.trim()) lines.push(`- **踩过的坑**：${n.pitfallFound.trim()}`);
      if (n.nextStep.trim()) lines.push(`- **下一步**：${n.nextStep.trim()}`);
      if (n.markdown.trim()) lines.push('', n.markdown.trim());
      lines.push('', '---', '');
    }
  }

  return { content: lines.join('\n'), count: entries.length };
}
