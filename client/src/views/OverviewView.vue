<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { ArrowRight, CheckCircle2, NotebookPen, Play } from 'lucide-vue-next';
import { hasNoteContent } from '@shared/curriculum/notesSummary';
import { appStore } from '@/stores/appStore';

const router = useRouter();

const completedSet = computed(() => new Set(appStore.progress.completedLessons));

const nextRecommendedLesson = computed(() => {
  const lessons = appStore.curriculum?.lessons ?? [];
  if (!lessons.length) return null;
  const firstUndone = lessons.find((l) => !completedSet.value.has(l.id));
  return firstUndone ?? lessons[lessons.length - 1];
});

const quizMastery = computed(() => {
  const vals = Object.values(appStore.progress.quizResults);
  if (!vals.length) return { done: 0, pct: 0 };
  const totalScore = vals.reduce((acc, v) => acc + v.score, 0);
  const totalMax = vals.reduce((acc, v) => acc + v.total, 0);
  return { done: vals.length, pct: totalMax ? Math.round((totalScore / totalMax) * 100) : 0 };
});

const validNoteCount = computed(
  () => Object.values(appStore.notes).filter((n) => hasNoteContent(n)).length
);

function phaseStats(phaseId: number) {
  const lessons = (appStore.curriculum?.lessons ?? []).filter((l) => l.phase === phaseId);
  const done = lessons.filter((l) => completedSet.value.has(l.id)).length;
  const targetLesson = lessons.find((l) => !completedSet.value.has(l.id)) ?? lessons[0];
  return {
    total: lessons.length,
    done,
    pct: lessons.length ? Math.round((done / lessons.length) * 100) : 0,
    targetLessonId: targetLesson?.id ?? 1
  };
}

const chapterCards = computed(() => {
  const chapters = appStore.curriculum?.chapters ?? [];
  const lessons = appStore.curriculum?.lessons ?? [];
  const phaseColorMap = new Map((appStore.curriculum?.phases ?? []).map((p) => [p.id, p.accentColor]));

  return chapters.map((ch) => {
    const chLessons = lessons.filter((l) => l.chapter === ch.chapter);
    const done = chLessons.filter((l) => completedSet.value.has(l.id)).length;
    const nextLesson = chLessons.find((l) => !completedSet.value.has(l.id)) ?? chLessons[0];
    const shortTitle = ch.title.replace(/^第\s*\d+\s*章\s*·\s*/, '');
    return {
      chapter: ch.chapter,
      shortTitle,
      langTag: ch.langTag,
      done,
      total: chLessons.length,
      pct: chLessons.length ? Math.round((done / chLessons.length) * 100) : 0,
      allDone: chLessons.length > 0 && done === chLessons.length,
      targetLessonId: nextLesson?.id ?? 1,
      accentColor: phaseColorMap.get(ch.phase) ?? 'var(--accent)'
    };
  });
});

function openLesson(id: number) {
  router.push(`/lesson/${id}`);
}
</script>

<template>
  <div class="overview">
    <section class="hero card">
      <div class="hero-content">
        <h1>AgentCraft 学习工作台</h1>
        <p class="hero-sub">贯穿项目：迷你电商售后与运营助手 · JS/TS → Python 16 章 80 课</p>
        <div class="hero-actions">
          <button
            v-if="nextRecommendedLesson"
            class="btn btn-primary"
            @click="openLesson(nextRecommendedLesson.id)"
          >
            <Play :size="15" />
            <span>继续 · {{ nextRecommendedLesson.code }} {{ nextRecommendedLesson.title }}</span>
          </button>
          <button class="btn" @click="router.push('/pitfalls')">
            <NotebookPen :size="15" />
            <span>踩坑手册</span>
          </button>
        </div>
      </div>

      <div class="stats-grid">
        <div class="stat-item">
          <span class="stat-label">已完成</span>
          <strong class="stat-val">{{ appStore.progress.completedLessons.length }}<small> / 80</small></strong>
        </div>
        <div class="stat-item">
          <span class="stat-label">自测正确率</span>
          <strong class="stat-val">{{ quizMastery.pct }}%</strong>
        </div>
        <div class="stat-item">
          <span class="stat-label">学习笔记</span>
          <strong class="stat-val">{{ validNoteCount }}<small> 篇</small></strong>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <h2>阶段路线</h2>
      </div>
      <div class="phase-grid">
        <div
          v-for="phase in appStore.curriculum?.phases ?? []"
          :key="phase.id"
          class="phase-card card"
          @click="openLesson(phaseStats(phase.id).targetLessonId)"
        >
          <div class="phase-top">
            <span class="badge badge-accent">{{ phase.chaptersLabel }}</span>
            <span class="badge">{{ phase.langLabel }}</span>
          </div>
          <h3>{{ phase.title }}</h3>
          <p class="phase-sub">{{ phase.subtitle }}</p>
          <div class="phase-foot">
            <div class="mini-bar">
              <div class="mini-fill" :style="{ width: `${phaseStats(phase.id).pct}%`, background: phase.accentColor }" />
            </div>
            <div class="phase-meta-row">
              <span>{{ phaseStats(phase.id).done }} / {{ phaseStats(phase.id).total }} 课</span>
              <span class="go-text">进入 <ArrowRight :size="13" class="go-arrow" /></span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <h2>章节进度（第 1 ~ 16 章）</h2>
      </div>
      <div class="chapter-grid">
        <div
          v-for="ch in chapterCards"
          :key="ch.chapter"
          class="chapter-card card"
          :class="{ done: ch.allDone }"
          @click="openLesson(ch.targetLessonId)"
        >
          <div class="chapter-top">
            <span class="chapter-num">第 {{ ch.chapter }} 章</span>
            <span class="chapter-count" :class="{ ok: ch.allDone }">
              <CheckCircle2 v-if="ch.allDone" :size="12" />
              {{ ch.done }}/{{ ch.total }}
            </span>
          </div>
          <div class="chapter-name" :title="ch.shortTitle">{{ ch.shortTitle }}</div>
          <div class="mini-bar">
            <div class="mini-fill" :style="{ width: `${ch.pct}%`, background: ch.allDone ? 'var(--success)' : ch.accentColor }" />
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.overview {
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.hero {
  padding: 22px 24px;
  display: grid;
  grid-template-columns: 1.5fr 1fr;
  gap: 20px;
  align-items: center;
}

.hero h1 {
  margin: 0 0 6px;
  font-size: 22px;
  line-height: 1.25;
  letter-spacing: -0.02em;
}

.hero-sub {
  margin: 0 0 16px;
  color: var(--text-muted);
  font-size: 13.5px;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.stat-item {
  padding: 12px 14px;
  border-radius: 10px;
  background: var(--bg-page);
  border: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-label {
  font-size: 12px;
  color: var(--text-muted);
}

.stat-val {
  font-size: 20px;
  line-height: 1.2;
}

.stat-val small {
  font-size: 12.5px;
  font-weight: 500;
  color: var(--text-muted);
}

.section-head {
  margin-bottom: 12px;
}

.section-head h2 {
  margin: 0;
  font-size: 16px;
}

.phase-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.phase-card {
  padding: 16px 18px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 6px;
  transition:
    transform var(--dur-base) var(--ease-apple),
    border-color var(--dur-fast) var(--ease-apple),
    box-shadow var(--dur-base) var(--ease-apple);
}

.phase-card:hover {
  transform: translateY(-2px);
  border-color: var(--accent);
  box-shadow: var(--shadow-md);
}

.phase-card:active {
  transform: translateY(0) scale(0.985);
}

.phase-card:hover .go-arrow {
  transform: translateX(3px);
}

.go-arrow {
  transition: transform var(--dur-fast) var(--ease-apple);
}

.phase-top {
  display: flex;
  justify-content: space-between;
  gap: 8px;
}

.phase-card h3 {
  margin: 2px 0 0;
  font-size: 15px;
}

.phase-sub {
  margin: 0;
  font-size: 13px;
  color: var(--text-secondary);
  flex: 1;
}

.phase-foot {
  margin-top: 8px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.mini-bar {
  height: 5px;
  border-radius: 99px;
  background: var(--bg-subtle);
  overflow: hidden;
}

.mini-fill {
  height: 100%;
  border-radius: 99px;
  transition: width var(--dur-slow) var(--ease-apple);
}

.phase-meta-row {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: var(--text-muted);
}

.go-text {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  color: var(--accent);
  font-weight: 500;
}

.chapter-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
}

.chapter-card {
  padding: 12px 14px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 8px;
  transition:
    transform var(--dur-base) var(--ease-apple),
    border-color var(--dur-fast) var(--ease-apple),
    box-shadow var(--dur-base) var(--ease-apple);
}

.chapter-card:hover {
  border-color: var(--accent);
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.chapter-card:active {
  transform: translateY(0) scale(0.985);
}

.chapter-card.done {
  border-color: rgba(15, 118, 110, 0.3);
}

.chapter-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.chapter-num {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--text-muted);
}

.chapter-count {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--text-muted);
}

.chapter-count.ok {
  color: var(--success);
  font-weight: 600;
}

.chapter-name {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (max-width: 1024px) {
  .hero,
  .phase-grid {
    grid-template-columns: 1fr;
  }
  .chapter-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 560px) {
  .chapter-grid {
    grid-template-columns: 1fr;
  }
}
</style>
