<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import type { ChapterMeta, Lesson, LessonNote, LessonStep, ProgressData } from '@shared/types';
import { resolveLessonPracticeGuide } from '@shared/curriculum/coachPromptBuilder';
import { hasNoteContent } from '@shared/curriculum/notesSummary';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  Copy,
  FolderCode,
  HelpCircle,
  Lock,
  NotebookPen,
  Target,
  Terminal,
  X
} from 'lucide-vue-next';
import { api } from '@/api/endpoints';
import {
  appStore,
  notify,
  toggleLessonComplete,
  toggleLessonTask,
  updateLessonStep
} from '@/stores/appStore';
import CodeBlock from '@/components/CodeBlock.vue';
import FlowDiagram from '@/components/FlowDiagram.vue';
import QuizCard from '@/components/QuizCard.vue';
import PromptCoach from '@/components/PromptCoach.vue';
import DailyNoteBox from '@/components/DailyNoteBox.vue';
import NotesSummaryModal from '@/components/NotesSummaryModal.vue';

const route = useRoute();
const router = useRouter();

const loading = ref(true);
const activeStep = ref<LessonStep>(1);
const stepTransition = ref<'apple-tab-next' | 'apple-tab-prev'>('apple-tab-next');
const lesson = ref<Lesson | null>(null);
const chapterMeta = ref<ChapterMeta | undefined>(undefined);
const totalLessons = ref(80);

const showStep1Confirm = ref(false);
const confirmingStep1 = ref(false);
const copiedField = ref<'path' | 'cmd' | ''>('');

const showSummaryModal = ref(false);
const summaryDraft = ref<Omit<LessonNote, 'lessonId' | 'updatedAt'>>({
  doneToday: '',
  pitfallFound: '',
  nextStep: '',
  markdown: '',
  tags: []
});

const lessonId = computed(() => Number(route.params.id) || 1);
const isCompleted = computed(() => appStore.progress.completedLessons.includes(lessonId.value));
const checkedTasks = computed(() => new Set(appStore.progress.checkedTasks[String(lessonId.value)] ?? []));
const savedQuiz = computed(() => appStore.progress.quizResults[String(lessonId.value)]);
const savedNote = computed(() => appStore.notes[String(lessonId.value)]);
const stepRecord = computed(() => appStore.progress.lessonSteps[String(lessonId.value)]);

const maxUnlockedStep = computed<LessonStep>(() => {
  if (isCompleted.value || savedQuiz.value) return 3;
  return stepRecord.value?.maxUnlockedStep ?? 1;
});

const practiceGuide = computed(() => (lesson.value ? resolveLessonPracticeGuide(lesson.value) : null));

const doneTaskCount = computed(() =>
  lesson.value ? lesson.value.tasks.filter((t) => checkedTasks.value.has(t.id)).length : 0
);

const noteExists = computed(() => hasNoteContent(savedNote.value));

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function formatInlineMd(text: string): string {
  return escapeHtml(text)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

function resolveLandingStep(id: number, progress: ProgressData): LessonStep {
  const key = String(id);
  const done = progress.completedLessons.includes(id);
  const rec = progress.lessonSteps?.[key];
  // 重要状态记忆：一旦进入过第 3 步或已标记完成，重新打开默认停留第 3 步
  if (done || rec?.enteredStep3At) {
    return 3;
  }
  if (rec?.currentStep) {
    return rec.currentStep;
  }
  return 1;
}

async function loadLesson(id: number) {
  loading.value = true;
  showStep1Confirm.value = false;
  showSummaryModal.value = false;

  const [lessonRes, visitRes] = await Promise.all([api.getLesson(id), api.visitLesson(id)]);
  loading.value = false;

  if (lessonRes.code !== 200 || !lessonRes.data) {
    notify(lessonRes.message || '加载课程失败', 'error');
    return;
  }

  lesson.value = lessonRes.data.lesson;
  chapterMeta.value = lessonRes.data.chapterMeta;
  totalLessons.value = lessonRes.data.totalLessons;

  if (visitRes.code === 200 && visitRes.data) {
    appStore.progress = visitRes.data;
  }

  activeStep.value = resolveLandingStep(id, appStore.progress);
}

watch(
  lessonId,
  (id) => {
    loadLesson(id);
  },
  { immediate: true }
);

function setStepView(next: LessonStep) {
  if (next === activeStep.value) return;
  stepTransition.value = next > activeStep.value ? 'apple-tab-next' : 'apple-tab-prev';
  activeStep.value = next;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function handleStepperClick(target: LessonStep) {
  if (target === activeStep.value) return;
  if (target > maxUnlockedStep.value) {
    notify(
      target === 2
        ? '请先完成第 1 步原理学习与本地编码，再点击「下一步」确认解锁第 2 步'
        : '请先在第 2 步完成自测作答并提交批阅，即可解锁第 3 步',
      'info'
    );
    return;
  }

  // 若尚未进入过第 3 步，切步同步持久化，确保跨设备无缝衔接；
  // 若已进入过第 3 步，切回 1/2 复习不覆盖默认停留第 3 步的记忆
  if (!stepRecord.value?.enteredStep3At && !isCompleted.value) {
    const ok = await updateLessonStep({ lessonId: lessonId.value, currentStep: target });
    if (!ok) return;
  }
  setStepView(target);
}

async function handleStep1Next() {
  if (maxUnlockedStep.value >= 2) {
    if (!stepRecord.value?.enteredStep3At && !isCompleted.value) {
      const ok = await updateLessonStep({ lessonId: lessonId.value, currentStep: 2 });
      if (!ok) return;
    }
    setStepView(2);
    return;
  }
  showStep1Confirm.value = true;
}

async function confirmEnterStep2() {
  confirmingStep1.value = true;
  const ok = await updateLessonStep({
    lessonId: lessonId.value,
    confirmStep1: true,
    currentStep: 2
  });
  confirmingStep1.value = false;
  if (!ok) return;
  showStep1Confirm.value = false;
  setStepView(2);
  notify('已解锁第 2 步：趁热打铁刷题', 'success');
}

async function handleStep2Next() {
  if (maxUnlockedStep.value < 3) {
    notify('请先完成全部题目并点击「提交并批阅」，即可解锁第 3 步', 'info');
    return;
  }
  const ok = await updateLessonStep({ lessonId: lessonId.value, currentStep: 3 });
  if (!ok) return;
  setStepView(3);
}

function copyPracticeText(text: string, field: 'path' | 'cmd') {
  navigator.clipboard.writeText(text).then(() => {
    copiedField.value = field;
    notify(field === 'path' ? '已复制推荐文件路径' : '已复制运行命令', 'success');
    window.setTimeout(() => {
      if (copiedField.value === field) copiedField.value = '';
    }, 1800);
  });
}

function handleOpenSummary(draft: Omit<LessonNote, 'lessonId' | 'updatedAt'>) {
  summaryDraft.value = draft;
  showSummaryModal.value = true;
}

function goLesson(id: number) {
  if (id < 1 || id > totalLessons.value) return;
  router.push(`/lesson/${id}`);
}

async function finishAndNext() {
  if (!isCompleted.value) {
    await toggleLessonComplete(lessonId.value);
  }
  if (lessonId.value < totalLessons.value) {
    goLesson(lessonId.value + 1);
  }
}
</script>

<template>
  <div v-if="loading && !lesson" class="state-loading">正在加载课程内容...</div>
  <article v-else-if="lesson" class="lesson-page">
    <!-- 顶部面包屑与自由切课 -->
    <div class="lesson-topbar">
      <div class="breadcrumb">
        <span class="badge badge-accent">{{ lesson.code }} / L{{ totalLessons }}</span>
        <span class="badge">{{ lesson.langTag }}</span>
        <span v-if="isCompleted" class="badge badge-success">
          <CheckCircle2 :size="12" />
          已完成
        </span>
        <span class="crumb-text">{{ chapterMeta?.title }}</span>
      </div>
      <div class="top-controls">
        <button class="btn btn-sm" :disabled="lesson.id <= 1" @click="goLesson(lesson.id - 1)">
          <ArrowLeft :size="14" />
          <span>上一课</span>
        </button>
        <button class="btn btn-sm" :disabled="lesson.id >= totalLessons" @click="goLesson(lesson.id + 1)">
          <span>下一课</span>
          <ArrowRight :size="14" />
        </button>
      </div>
    </div>

    <!-- 课程标题与极小问题 -->
    <header class="lesson-header card">
      <h1>{{ lesson.title }}</h1>
      <div class="meta-row">
        <span class="meta-item"><Clock :size="13" /> {{ lesson.estimatedMinutes }} min</span>
        <span v-for="tag in lesson.jdMapping" :key="tag" class="badge badge-warning">{{ tag }}</span>
      </div>
      <div class="tiny-problem-box">
        <div class="tp-label"><Target :size="14" /> 本课极小问题</div>
        <div class="tp-text" v-html="formatInlineMd(lesson.tinyProblem)" />
      </div>
    </header>

    <!-- 三步走进度条 -->
    <nav class="stepper card" aria-label="学习步骤进度条">
      <button
        class="step-node"
        :class="{ active: activeStep === 1, done: maxUnlockedStep >= 2 }"
        @click="handleStepperClick(1)"
      >
        <span class="step-badge">
          <Check v-if="maxUnlockedStep >= 2 && activeStep !== 1" :size="13" />
          <span v-else>1</span>
        </span>
        <div class="step-info">
          <div class="step-title">
            <BookOpen :size="14" />
            <span>原理讲解与动手</span>
          </div>
          <div class="step-sub">吃透核心 + 本地敲代码</div>
        </div>
      </button>

      <div class="step-line" :class="{ lit: maxUnlockedStep >= 2 }" />

      <button
        class="step-node"
        :class="{
          active: activeStep === 2,
          done: maxUnlockedStep >= 3,
          locked: maxUnlockedStep < 2
        }"
        @click="handleStepperClick(2)"
      >
        <span class="step-badge">
          <Lock v-if="maxUnlockedStep < 2" :size="12" />
          <Check v-else-if="maxUnlockedStep >= 3 && activeStep !== 2" :size="13" />
          <span v-else>2</span>
        </span>
        <div class="step-info">
          <div class="step-title">
            <HelpCircle :size="14" />
            <span>趁热打铁刷题</span>
            <span v-if="savedQuiz" class="mini-pill ok">{{ savedQuiz.score }}/{{ savedQuiz.total }}</span>
          </div>
          <div class="step-sub">{{ maxUnlockedStep < 2 ? '确认第 1 步后解锁' : '提交批阅后解锁第 3 步' }}</div>
        </div>
      </button>

      <div class="step-line" :class="{ lit: maxUnlockedStep >= 3 }" />

      <button
        class="step-node"
        :class="{
          active: activeStep === 3,
          done: isCompleted,
          locked: maxUnlockedStep < 3
        }"
        @click="handleStepperClick(3)"
      >
        <span class="step-badge">
          <Lock v-if="maxUnlockedStep < 3" :size="12" />
          <Check v-else-if="isCompleted && activeStep !== 3" :size="13" />
          <span v-else>3</span>
        </span>
        <div class="step-info">
          <div class="step-title">
            <NotebookPen :size="14" />
            <span>Agent 陪练与笔记</span>
            <span v-if="noteExists" class="note-dot" title="已记录笔记" />
          </div>
          <div class="step-sub">
            {{ maxUnlockedStep < 3 ? '刷题批阅后解锁' : isCompleted ? '已完成 · 随时复盘' : '深化训练 + 随手记' }}
          </div>
        </div>
      </button>
    </nav>

    <!-- 步骤主体内容 -->
    <transition :name="stepTransition" mode="out-in">
      <!-- 第一步：知识点讲解 + 动手编码引导 -->
      <div v-if="activeStep === 1" key="step-1" class="step-stack">
        <section class="content-card card">
          <p class="summary-text" v-html="formatInlineMd(lesson.concept.summary)" />

          <ul class="key-points">
            <li v-for="(pt, idx) in lesson.concept.keyPoints" :key="idx" v-html="formatInlineMd(pt)" />
          </ul>

          <div class="sub-block">
            <h4>执行链路图解</h4>
            <FlowDiagram :steps="lesson.concept.diagramSteps" />
          </div>

          <div class="sub-block">
            <h4>本课参考代码</h4>
            <CodeBlock
              :filename="lesson.concept.codeSnippet.filename"
              :language="lesson.concept.codeSnippet.language"
              :caption="lesson.concept.codeSnippet.caption"
              :code="lesson.concept.codeSnippet.code"
            />
          </div>

          <div class="pitfall-banner">
            <AlertTriangle :size="16" class="warn-icon" />
            <div>
              <strong>踩坑警示：</strong>
              <span v-html="formatInlineMd(lesson.concept.pitfallWarning)" />
            </div>
          </div>
        </section>

        <!-- 本地实操指引卡片 -->
        <section v-if="practiceGuide" class="practice-card card">
          <div class="practice-head">
            <div class="practice-title">
              <FolderCode :size="18" class="accent-icon" />
              <div>
                <h2>动手实操指引 · {{ practiceGuide.repoName }}</h2>
                <p>请打开本地练习仓库 <code>{{ practiceGuide.repoName }}</code>，对照上方思路亲手建文件、写代码并运行验证。</p>
              </div>
            </div>
            <span class="progress-tag">{{ doneTaskCount }} / {{ lesson.tasks.length }} 清单已勾</span>
          </div>

          <div class="cmd-grid">
            <div class="cmd-box">
              <div class="cmd-label">
                <FolderCode :size="13" />
                <span>推荐文件路径</span>
              </div>
              <div class="cmd-value-row">
                <code>{{ practiceGuide.filePath }}</code>
                <button class="copy-mini" @click="copyPracticeText(practiceGuide.filePath, 'path')">
                  <Check v-if="copiedField === 'path'" :size="13" />
                  <Copy v-else :size="13" />
                  <span>{{ copiedField === 'path' ? '已复制' : '复制' }}</span>
                </button>
              </div>
            </div>

            <div class="cmd-box">
              <div class="cmd-label">
                <Terminal :size="13" />
                <span>推荐运行命令</span>
              </div>
              <div class="cmd-value-row">
                <code>{{ practiceGuide.runCommand }}</code>
                <button class="copy-mini" @click="copyPracticeText(practiceGuide.runCommand, 'cmd')">
                  <Check v-if="copiedField === 'cmd'" :size="13" />
                  <Copy v-else :size="13" />
                  <span>{{ copiedField === 'cmd' ? '已复制' : '复制' }}</span>
                </button>
              </div>
            </div>
          </div>

          <div class="task-list">
            <button
              v-for="task in lesson.tasks"
              :key="task.id"
              class="task-row"
              :class="{ checked: checkedTasks.has(task.id) }"
              @click="toggleLessonTask(lesson.id, task.id)"
            >
              <CheckCircle2 v-if="checkedTasks.has(task.id)" :size="17" class="ok-icon apple-pop" />
              <Circle v-else :size="17" class="idle-icon" />
              <span v-html="formatInlineMd(task.text)" />
            </button>
          </div>

          <div class="accept-box">
            <h4>自查验收标准</h4>
            <ul>
              <li v-for="(c, i) in lesson.acceptanceCriteria" :key="i" v-html="formatInlineMd(c)" />
            </ul>
          </div>
        </section>

        <footer class="step-footer card">
          <span class="footer-tip">先在本地亲手敲完并跑通，再进入第 2 步趁热刷题</span>
          <button class="btn btn-primary" @click="handleStep1Next">
            <span>下一步：趁热打铁刷题</span>
            <ArrowRight :size="15" />
          </button>
        </footer>
      </div>

      <!-- 第二步：趁热打铁刷题 -->
      <div v-else-if="activeStep === 2" key="step-2" class="step-stack">
        <QuizCard :lesson-id="lesson.id" :quizzes="lesson.quizzes" :saved-result="savedQuiz" />

        <footer class="step-footer card">
          <button class="btn" @click="handleStepperClick(1)">
            <ArrowLeft :size="15" />
            <span>上一步：回看讲解与代码</span>
          </button>
          <div class="footer-right">
            <span v-if="maxUnlockedStep < 3" class="gate-hint">
              <Lock :size="13" />
              提交批阅后解锁第 3 步
            </span>
            <button class="btn btn-primary" :disabled="maxUnlockedStep < 3" @click="handleStep2Next">
              <span>下一步：Agent 陪练与笔记</span>
              <ArrowRight :size="15" />
            </button>
          </div>
        </footer>
      </div>

      <!-- 第三步：Coding Agent 陪练 + 笔记本 + 无校验完成 -->
      <div v-else key="step-3" class="step-stack">
        <PromptCoach :lesson="lesson" :chapter-meta="chapterMeta" :quiz-result="savedQuiz" />
        <DailyNoteBox :lesson-id="lesson.id" :note="savedNote" @open-summary="handleOpenSummary" />

        <footer class="step-footer card">
          <button class="btn" @click="handleStepperClick(2)">
            <ArrowLeft :size="15" />
            <span>回看第 2 步刷题</span>
          </button>
          <div class="footer-right">
            <button
              class="btn"
              :class="isCompleted ? 'btn-success' : 'btn-primary'"
              @click="toggleLessonComplete(lesson.id)"
            >
              <CheckCircle2 :size="15" :class="{ 'apple-pop': isCompleted }" />
              <span>{{ isCompleted ? '已完成本课' : '标记本课完成' }}</span>
            </button>
            <button v-if="lesson.id < totalLessons" class="btn btn-primary" @click="finishAndNext">
              <span>完成并下一课 L{{ String(lesson.id + 1).padStart(2, '0') }}</span>
              <ArrowRight :size="15" />
            </button>
          </div>
        </footer>
      </div>
    </transition>

    <!-- 第 1 步进入第 2 步的二次确认弹窗 -->
    <transition name="apple-modal">
      <div v-if="showStep1Confirm" class="modal-mask" @click.self="showStep1Confirm = false">
        <div class="modal-card card">
          <div class="modal-head">
            <h3>确认已动手完成第 1 步？</h3>
            <button class="close-btn" aria-label="关闭" @click="showStep1Confirm = false">
              <X :size="18" />
            </button>
          </div>
          <p class="confirm-desc">
            进入「趁热打铁刷题」前，请确认你已经完成了以下两件事：
          </p>
          <ul class="confirm-list">
            <li>已理解本课核心原理、执行链路与踩坑警示；</li>
            <li>
              已在本地 <code>{{ practiceGuide?.repoName }}</code> 中亲手创建
              <code>{{ practiceGuide?.filePath }}</code> 并成功运行验证。
            </li>
          </ul>
          <div class="modal-foot">
            <button class="btn" @click="showStep1Confirm = false">先回去继续写代码</button>
            <button class="btn btn-primary" :disabled="confirmingStep1" @click="confirmEnterStep2">
              <span>{{ confirmingStep1 ? '解锁中...' : '已完成并跑通，进入第 2 步' }}</span>
              <ArrowRight :size="14" />
            </button>
          </div>
        </div>
      </div>
    </transition>

    <!-- 笔记一键汇总弹窗 -->
    <NotesSummaryModal
      :visible="showSummaryModal"
      :lesson="lesson"
      :chapter-meta="chapterMeta"
      :current-note-draft="summaryDraft"
      @close="showSummaryModal = false"
    />
  </article>
</template>

<style scoped>
.state-loading {
  padding: 60px 0;
  text-align: center;
  color: var(--text-muted);
}

.lesson-page {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.lesson-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.crumb-text {
  font-size: 13px;
  color: var(--text-muted);
}

.top-controls {
  display: flex;
  gap: 8px;
}

.lesson-header {
  padding: 20px 22px;
}

.lesson-header h1 {
  margin: 0 0 10px;
  font-size: 21px;
  line-height: 1.3;
}

.meta-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}

.meta-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12.5px;
  color: var(--text-muted);
}

.tiny-problem-box {
  padding: 12px 14px;
  border-radius: 10px;
  background: var(--accent-soft);
  border: 1px solid rgba(59, 91, 219, 0.2);
}

.tp-label {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  font-weight: 700;
  color: var(--accent);
  margin-bottom: 3px;
}

.tp-text {
  font-size: 14.5px;
  font-weight: 600;
  color: var(--text-primary);
}

/* 三步进度条 */
.stepper {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
}

.step-node {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 12px;
  border-radius: 10px;
  border: 1px solid transparent;
  background: transparent;
  text-align: left;
  cursor: pointer;
  transition:
    background-color var(--dur-fast) var(--ease-apple),
    border-color var(--dur-fast) var(--ease-apple),
    opacity var(--dur-fast) var(--ease-apple);
}

.step-node:hover:not(.locked) {
  background: var(--bg-subtle);
}

.step-node.active {
  background: var(--accent-soft);
  border-color: rgba(59, 91, 219, 0.28);
}

.step-node.locked {
  opacity: 0.56;
  cursor: not-allowed;
}

.step-badge {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  border: 1.5px solid var(--border-strong);
  background: var(--bg-card);
  color: var(--text-secondary);
  font-size: 12px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition:
    background-color var(--dur-fast) var(--ease-apple),
    border-color var(--dur-fast) var(--ease-apple),
    color var(--dur-fast) var(--ease-apple);
}

.step-node.active .step-badge {
  background: var(--accent);
  border-color: var(--accent);
  color: #fff;
}

.step-node.done:not(.active) .step-badge {
  background: var(--success);
  border-color: var(--success);
  color: #fff;
}

.step-info {
  min-width: 0;
  flex: 1;
}

.step-title {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-primary);
}

.step-node.active .step-title {
  color: var(--accent);
}

.step-sub {
  font-size: 11.5px;
  color: var(--text-muted);
  margin-top: 1px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.step-line {
  width: 24px;
  height: 2px;
  border-radius: 99px;
  background: var(--border-color);
  flex-shrink: 0;
  transition: background-color var(--dur-base) var(--ease-apple);
}

.step-line.lit {
  background: var(--success);
}

.mini-pill {
  font-size: 11px;
  font-family: var(--font-mono);
  padding: 1px 6px;
  border-radius: 99px;
}

.mini-pill.ok {
  background: var(--success-soft);
  color: var(--success);
}

.note-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--success);
}

.step-stack {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.content-card {
  padding: 20px 22px;
}

.summary-text {
  margin: 0 0 14px;
  font-size: 14.5px;
  line-height: 1.75;
  color: var(--text-primary);
}

.key-points {
  margin: 0 0 18px;
  padding-left: 20px;
  display: flex;
  flex-direction: column;
  gap: 9px;
  color: var(--text-secondary);
  font-size: 14px;
  line-height: 1.68;
}

.sub-block {
  margin-top: 18px;
}

.sub-block h4 {
  margin: 0 0 10px;
  font-size: 12.5px;
  color: var(--text-muted);
  letter-spacing: 0.03em;
}

.pitfall-banner {
  margin-top: 18px;
  padding: 12px 14px;
  border-radius: 10px;
  background: var(--warning-soft);
  border: 1px solid rgba(180, 83, 9, 0.22);
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 13.5px;
  line-height: 1.65;
  color: var(--text-primary);
}

.warn-icon {
  color: var(--warning);
  flex-shrink: 0;
  margin-top: 3px;
}

/* 动手实操指引卡片 */
.practice-card {
  padding: 20px 22px;
  border-left: 3px solid var(--accent);
}

.practice-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}

.practice-title {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.practice-title h2 {
  margin: 0 0 3px;
  font-size: 16px;
}

.practice-title p {
  margin: 0;
  font-size: 13px;
  color: var(--text-secondary);
}

.accent-icon {
  color: var(--accent);
  flex-shrink: 0;
  margin-top: 2px;
}

.progress-tag {
  font-size: 12px;
  color: var(--text-muted);
  font-family: var(--font-mono);
}

.cmd-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  margin-bottom: 14px;
}

.cmd-box {
  padding: 10px 12px;
  border-radius: 9px;
  background: var(--bg-page);
  border: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.cmd-label {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 11.5px;
  color: var(--text-muted);
  font-weight: 500;
}

.cmd-value-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.cmd-value-row code {
  font-size: 12.5px;
  word-break: break-all;
}

.copy-mini {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  border-radius: 6px;
  border: 1px solid var(--border-color);
  background: var(--bg-card);
  color: var(--text-secondary);
  font-size: 11.5px;
  cursor: pointer;
  flex-shrink: 0;
  transition:
    border-color var(--dur-fast) var(--ease-apple),
    color var(--dur-fast) var(--ease-apple);
}

.copy-mini:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.task-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.task-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 9px;
  border: 1px solid var(--border-color);
  background: var(--bg-page);
  text-align: left;
  font-size: 13.5px;
  cursor: pointer;
  transition:
    transform var(--dur-instant) var(--ease-apple),
    border-color var(--dur-fast) var(--ease-apple),
    background-color var(--dur-fast) var(--ease-apple),
    color var(--dur-fast) var(--ease-apple);
}

.task-row:hover {
  border-color: var(--accent);
}

.task-row:active {
  transform: scale(0.99);
}

.task-row.checked {
  background: var(--success-soft);
  border-color: transparent;
  color: var(--text-secondary);
  text-decoration: line-through;
}

.ok-icon {
  color: var(--success);
  flex-shrink: 0;
  margin-top: 2px;
}

.idle-icon {
  color: var(--text-muted);
  flex-shrink: 0;
  margin-top: 2px;
}

.accept-box {
  margin-top: 14px;
  padding: 12px 14px;
  border-radius: 9px;
  background: var(--bg-subtle);
}

.accept-box h4 {
  margin: 0 0 7px;
  font-size: 12.5px;
  color: var(--text-secondary);
}

.accept-box ul {
  margin: 0;
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 13px;
  color: var(--text-secondary);
}

.step-footer {
  padding: 14px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.footer-tip {
  font-size: 13px;
  color: var(--text-muted);
}

.footer-right {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.gate-hint {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12.5px;
  color: var(--warning);
}

/* 二次确认弹窗 */
.modal-mask {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.52);
  backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1100;
  padding: 20px;
}

.modal-card {
  width: 100%;
  max-width: 480px;
  padding: 22px 24px;
  box-shadow: var(--shadow-md);
}

.modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.modal-head h3 {
  margin: 0;
  font-size: 17px;
}

.close-btn {
  border: none;
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
  border-radius: 7px;
  padding: 4px;
  display: inline-flex;
}

.close-btn:hover {
  background: var(--bg-subtle);
  color: var(--text-primary);
}

.confirm-desc {
  margin: 0 0 10px;
  font-size: 13.5px;
  color: var(--text-secondary);
}

.confirm-list {
  margin: 0 0 18px;
  padding: 12px 14px 12px 30px;
  border-radius: 10px;
  background: var(--bg-subtle);
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 13.5px;
  line-height: 1.55;
  color: var(--text-primary);
}

.modal-foot {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  flex-wrap: wrap;
}

@media (max-width: 780px) {
  .stepper {
    flex-direction: column;
    align-items: stretch;
  }
  .step-line {
    display: none;
  }
  .cmd-grid {
    grid-template-columns: 1fr;
  }
}
</style>
