<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Compass,
  LogOut,
  Moon,
  NotebookPen,
  Search,
  Sun
} from 'lucide-vue-next';
import { hasNoteContent } from '@shared/curriculum/notesSummary';
import { appStore, logoutSession, toggleTheme } from '@/stores/appStore';
import { useSlidingIndicator } from '@/composables/useSlidingIndicator';

const route = useRoute();
const router = useRouter();
const searchQuery = ref('');
const selectedPhase = ref<number | 0>(0);
const expandedChapters = ref<Set<number>>(new Set([1]));

const { containerRef: phaseRef, indicatorStyle: phaseIndicatorStyle } = useSlidingIndicator(selectedPhase);

const currentLessonId = computed(() => {
  if (route.name === 'lesson') return Number(route.params.id);
  return 0;
});

watch(
  [currentLessonId, () => appStore.curriculum],
  ([id]) => {
    if (!id || !appStore.curriculum) return;
    const found = appStore.curriculum.lessons.find((l) => l.id === id);
    if (found) expandedChapters.value.add(found.chapter);
  },
  { immediate: true }
);

const completedSet = computed(() => new Set(appStore.progress.completedLessons));
const totalLessons = computed(() => appStore.curriculum?.lessons.length ?? 80);
const completionPct = computed(() =>
  totalLessons.value ? Math.round((appStore.progress.completedLessons.length / totalLessons.value) * 100) : 0
);
const validNoteCount = computed(
  () => Object.values(appStore.notes).filter((n) => hasNoteContent(n)).length
);

const filteredChapters = computed(() => {
  if (!appStore.curriculum) return [];
  const q = searchQuery.value.trim().toLowerCase();
  return appStore.curriculum.chapters
    .filter((c) => selectedPhase.value === 0 || c.phase === selectedPhase.value)
    .map((c) => {
      const chapterAllLessons = appStore.curriculum!.lessons.filter((l) => l.chapter === c.chapter);
      const doneCount = chapterAllLessons.filter((l) => completedSet.value.has(l.id)).length;
      const lessons = chapterAllLessons.filter((l) => {
        if (!q) return true;
        return (
          l.title.toLowerCase().includes(q) ||
          l.code.toLowerCase().includes(q) ||
          l.tinyProblem.toLowerCase().includes(q) ||
          c.title.toLowerCase().includes(q) ||
          l.jdMapping.some((j) => j.toLowerCase().includes(q))
        );
      });
      return { ...c, lessons, doneCount, totalCount: chapterAllLessons.length };
    })
    .filter((c) => c.lessons.length > 0);
});

function isChapterOpen(chapter: number) {
  return expandedChapters.value.has(chapter) || Boolean(searchQuery.value.trim());
}

function toggleChapter(chapter: number) {
  if (expandedChapters.value.has(chapter)) expandedChapters.value.delete(chapter);
  else expandedChapters.value.add(chapter);
}

function go(path: string) {
  router.push(path);
}

async function handleLogout() {
  await logoutSession();
  router.replace('/login');
}
</script>

<template>
  <aside class="sidebar">
    <div class="sidebar-header">
      <div class="brand" @click="go('/')">
        <div class="brand-logo">AC</div>
        <div>
          <div class="brand-title">AgentCraft</div>
          <div class="brand-sub">16 章 · 80 课</div>
        </div>
      </div>
      <div class="header-actions">
        <button class="icon-btn" :title="appStore.settings.theme === 'dark' ? '切换浅色' : '切换暗黑'" @click="toggleTheme">
          <Sun v-if="appStore.settings.theme === 'dark'" :size="16" />
          <Moon v-else :size="16" />
        </button>
        <button class="icon-btn" title="退出登录" @click="handleLogout">
          <LogOut :size="15" />
        </button>
      </div>
    </div>

    <nav class="primary-nav">
      <button class="nav-item" :class="{ active: route.name === 'overview' }" @click="go('/')">
        <Compass :size="16" />
        <span>学习总览</span>
      </button>
      <button class="nav-item" :class="{ active: route.name === 'pitfalls' }" @click="go('/pitfalls')">
        <NotebookPen :size="16" />
        <span>踩坑手册</span>
        <span class="nav-count">{{ validNoteCount }}</span>
      </button>
    </nav>

    <div class="progress-box">
      <div class="progress-head">
        <span>学习进度</span>
        <strong>{{ appStore.progress.completedLessons.length }} / {{ totalLessons }}</strong>
      </div>
      <div class="progress-track">
        <div class="progress-fill" :style="{ width: `${completionPct}%` }" />
      </div>
    </div>

    <div class="filter-zone">
      <div class="search-wrap">
        <Search :size="14" class="search-icon" />
        <input v-model="searchQuery" class="search-input" placeholder="搜索章节或课程..." />
      </div>
      <div ref="phaseRef" class="phase-pills">
        <div class="phase-indicator" :style="phaseIndicatorStyle" />
        <button class="phase-pill" :class="{ active: selectedPhase === 0 }" @click="selectedPhase = 0">全部</button>
        <button
          v-for="p in [1, 2, 3, 4]"
          :key="p"
          class="phase-pill"
          :class="{ active: selectedPhase === p }"
          @click="selectedPhase = p"
        >
          P{{ p }}
        </button>
      </div>
    </div>

    <div class="course-tree">
      <div v-for="c in filteredChapters" :key="c.chapter" class="chapter-group">
        <button class="chapter-header" @click="toggleChapter(c.chapter)">
          <ChevronRight :size="14" class="chevron-rot" :class="{ open: isChapterOpen(c.chapter) }" />
          <span class="chapter-title">{{ c.title }}</span>
          <span class="chapter-stat" :class="{ allDone: c.doneCount === c.totalCount && c.totalCount > 0 }">
            {{ c.doneCount }}/{{ c.totalCount }}
          </span>
        </button>
        <div class="collapse-grid" :class="{ open: isChapterOpen(c.chapter) }">
          <div class="collapse-inner">
            <div class="chapter-lessons">
              <button
                v-for="lesson in c.lessons"
                :key="lesson.id"
                class="lesson-link"
                :class="{ active: currentLessonId === lesson.id, done: completedSet.has(lesson.id) }"
                @click="go(`/lesson/${lesson.id}`)"
              >
                <CheckCircle2 v-if="completedSet.has(lesson.id)" :size="14" class="done-icon apple-pop" />
                <BookOpen v-else :size="14" class="todo-icon" />
                <span class="lesson-code">{{ lesson.code }}</span>
                <span class="lesson-name">{{ lesson.title }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  width: 300px;
  min-width: 300px;
  height: 100vh;
  position: sticky;
  top: 0;
  display: flex;
  flex-direction: column;
  background: var(--bg-sidebar);
  border-right: 1px solid var(--border-color);
  padding: 14px 12px 12px;
  gap: 10px;
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 2px 4px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  transition: opacity var(--dur-fast) var(--ease-apple);
}

.brand:hover {
  opacity: 0.85;
}

.brand-logo {
  width: 32px;
  height: 32px;
  border-radius: 9px;
  background: var(--accent);
  color: #fff;
  font-weight: 700;
  font-size: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  letter-spacing: 0.5px;
}

.brand-title {
  font-weight: 700;
  font-size: 15px;
  line-height: 1.2;
}

.brand-sub {
  font-size: 11.5px;
  color: var(--text-muted);
}

.header-actions {
  display: flex;
  gap: 6px;
}

.icon-btn {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  border: 1px solid var(--border-color);
  background: var(--bg-card);
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition:
    transform var(--dur-instant) var(--ease-apple),
    border-color var(--dur-fast) var(--ease-apple),
    color var(--dur-fast) var(--ease-apple);
}

.icon-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.icon-btn:active {
  transform: scale(0.92);
}

.primary-nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 8px 10px;
  border-radius: 8px;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-size: 13.5px;
  font-weight: 500;
  cursor: pointer;
  text-align: left;
  transition:
    transform var(--dur-instant) var(--ease-apple),
    background-color var(--dur-fast) var(--ease-apple),
    color var(--dur-fast) var(--ease-apple);
}

.nav-item:hover {
  background: var(--bg-card);
  color: var(--text-primary);
}

.nav-item:active {
  transform: scale(0.98);
}

.nav-item.active {
  background: var(--accent-soft);
  color: var(--accent);
  font-weight: 600;
}

.nav-count {
  margin-left: auto;
  font-size: 11px;
  padding: 1px 7px;
  border-radius: 99px;
  background: var(--bg-subtle);
  color: var(--text-muted);
}

.progress-box {
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
}

.progress-head {
  display: flex;
  justify-content: space-between;
  font-size: 11.5px;
  color: var(--text-muted);
  margin-bottom: 6px;
}

.progress-head strong {
  color: var(--text-primary);
}

.progress-track {
  height: 6px;
  background: var(--bg-subtle);
  border-radius: 99px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: var(--accent);
  border-radius: 99px;
  transition: width var(--dur-slow) var(--ease-apple);
}

.filter-zone {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.search-wrap {
  position: relative;
}

.search-icon {
  position: absolute;
  left: 9px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
}

.search-input {
  width: 100%;
  padding: 6px 10px 6px 28px;
  border-radius: 8px;
  border: 1px solid var(--border-color);
  background: var(--bg-card);
  font-size: 12.5px;
  outline: none;
  transition:
    border-color var(--dur-fast) var(--ease-apple),
    box-shadow var(--dur-fast) var(--ease-apple);
}

.search-input:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-soft);
}

.phase-pills {
  position: relative;
  display: flex;
  gap: 2px;
  padding: 3px;
  border-radius: 9px;
  background: var(--bg-subtle);
  border: 1px solid var(--border-color);
}

.phase-indicator {
  position: absolute;
  top: 0;
  left: 0;
  border-radius: 6px;
  background: var(--accent);
  box-shadow: var(--shadow-sm);
  pointer-events: none;
  z-index: 0;
}

.phase-pill {
  position: relative;
  z-index: 1;
  flex: 1;
  padding: 4px 0;
  border-radius: 6px;
  border: none;
  background: transparent;
  font-size: 11.5px;
  font-weight: 500;
  color: var(--text-secondary);
  cursor: pointer;
  transition: color var(--dur-fast) var(--ease-apple);
}

.phase-pill:hover {
  color: var(--text-primary);
}

.phase-pill.active {
  color: #fff;
  font-weight: 600;
}

.course-tree {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-right: 2px;
}

.chapter-header {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 6px;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  text-align: left;
  border-radius: 6px;
  transition:
    background-color var(--dur-fast) var(--ease-apple),
    color var(--dur-fast) var(--ease-apple);
}

.chapter-header:hover {
  background: var(--bg-subtle);
  color: var(--text-primary);
}

.chapter-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chapter-stat {
  font-family: var(--font-mono);
  font-size: 10.5px;
  color: var(--text-muted);
  flex-shrink: 0;
}

.chapter-stat.allDone {
  color: var(--success);
}

.chapter-lessons {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 2px 0 4px 8px;
}

.lesson-link {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 8px;
  border-radius: 7px;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-size: 12.5px;
  cursor: pointer;
  text-align: left;
  transition:
    transform var(--dur-instant) var(--ease-apple),
    background-color var(--dur-fast) var(--ease-apple),
    color var(--dur-fast) var(--ease-apple);
}

.lesson-link:hover {
  background: var(--bg-card);
  color: var(--text-primary);
}

.lesson-link:active {
  transform: scale(0.985);
}

.lesson-link.active {
  background: var(--accent-soft);
  color: var(--accent);
  font-weight: 600;
}

.done-icon {
  color: var(--success);
  flex-shrink: 0;
}

.todo-icon {
  color: var(--text-muted);
  flex-shrink: 0;
  opacity: 0.7;
}

.lesson-code {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--text-muted);
  flex-shrink: 0;
}

.lesson-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (max-width: 960px) {
  .sidebar {
    width: 100%;
    min-width: 0;
    height: auto;
    position: static;
    border-right: none;
    border-bottom: 1px solid var(--border-color);
  }
  .course-tree {
    max-height: 240px;
  }
}
</style>
