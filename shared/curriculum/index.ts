import { CHAPTERS, PHASES } from './meta';
import { PHASE1_LESSONS } from './phase1';
import { PHASE2_LESSONS } from './phase2';
import { PHASE3_LESSONS } from './phase3';
import { PHASE4_LESSONS } from './phase4';
import { resolveLessonPracticeGuide } from './coachPromptBuilder';
import type { Lesson } from '../types';

export { CHAPTERS, PHASES, resolveLessonPracticeGuide };

export const ALL_LESSONS: Lesson[] = [
  ...PHASE1_LESSONS,
  ...PHASE2_LESSONS,
  ...PHASE3_LESSONS,
  ...PHASE4_LESSONS
];

const lessonMap = new Map<number, Lesson>(ALL_LESSONS.map((l) => [l.id, l]));

export function getLessonById(id: number): Lesson | undefined {
  return lessonMap.get(id);
}

export function getCurriculumSummary() {
  return {
    phases: PHASES,
    chapters: CHAPTERS,
    lessons: ALL_LESSONS.map((l) => ({
      id: l.id,
      code: l.code,
      chapter: l.chapter,
      phase: l.phase,
      langTag: l.langTag,
      title: l.title,
      tinyProblem: l.tinyProblem,
      estimatedMinutes: l.estimatedMinutes,
      jdMapping: l.jdMapping
    }))
  };
}
