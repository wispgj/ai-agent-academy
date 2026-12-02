<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { LessonQuiz, QuizSubmission } from '@shared/types';
import { CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-vue-next';
import { api } from '@/api/endpoints';
import { appStore, notify } from '@/stores/appStore';

const props = defineProps<{
  lessonId: number;
  quizzes: LessonQuiz[];
  savedResult?: QuizSubmission;
}>();

const emit = defineEmits<{
  submitted: [result: QuizSubmission];
}>();

const selected = ref<Record<string, number>>({});
const submitted = ref(false);
const submitting = ref(false);
const retrying = ref(false);

watch(
  () => props.lessonId,
  () => {
    retrying.value = false;
    if (props.savedResult) {
      selected.value = { ...props.savedResult.answers };
      submitted.value = true;
    } else {
      selected.value = {};
      submitted.value = false;
    }
  },
  { immediate: true }
);

watch(
  () => props.savedResult,
  (val) => {
    if (retrying.value) return;
    if (val) {
      selected.value = { ...val.answers };
      submitted.value = true;
    }
  }
);

const answeredCount = computed(() => Object.keys(selected.value).length);
const wrongCount = computed(() => {
  if (!props.savedResult) return 0;
  return props.savedResult.total - props.savedResult.score;
});

function pick(quizId: string, optionIdx: number) {
  if (submitted.value) return;
  selected.value[quizId] = optionIdx;
}

async function handleSubmit() {
  if (answeredCount.value < props.quizzes.length) {
    notify(`还有 ${props.quizzes.length - answeredCount.value} 题未作答，请全部完成后提交批阅`, 'info');
    return;
  }
  submitting.value = true;
  const res = await api.submitQuiz(props.lessonId, selected.value);
  submitting.value = false;
  if (res.code !== 200 || !res.data) {
    notify(res.message || '提交自测失败', 'error');
    return;
  }
  appStore.progress = res.data.progress;
  retrying.value = false;
  submitted.value = true;
  emit('submitted', res.data.result);
  notify(
    `批阅完成：得分 ${res.data.result.score} / ${res.data.result.total}，已解锁第 3 步`,
    'success'
  );
}

function resetQuiz() {
  retrying.value = true;
  selected.value = {};
  submitted.value = false;
}
</script>

<template>
  <div class="quiz-box card">
    <div class="quiz-head">
      <div class="quiz-title-wrap">
        <HelpCircle :size="17" class="accent-icon" />
        <h3>趁热打铁自测（{{ quizzes.length }} 题）</h3>
      </div>
      <div
        v-if="submitted && savedResult"
        class="badge"
        :class="wrongCount === 0 ? 'badge-success' : 'badge-warning'"
      >
        得分 {{ savedResult.score }} / {{ savedResult.total }}
      </div>
      <div v-else class="progress-count">已答 {{ answeredCount }} / {{ quizzes.length }}</div>
    </div>

    <div v-if="submitted && savedResult" class="result-banner" :class="wrongCount === 0 ? 'perfect' : 'review'">
      <CheckCircle2 v-if="wrongCount === 0" :size="16" />
      <HelpCircle v-else :size="16" />
      <span v-if="wrongCount === 0">
        全部答对！第 3 步已解锁，可直接进入 Coding Agent 陪练与笔记。
      </span>
      <span v-else>
        答对 {{ savedResult.score }} / {{ savedResult.total }} 题（有 {{ wrongCount }} 道错题）。错题已自动同步到第 3 步的陪练提示词中，你可以先细看解析或重新刷题巩固。
      </span>
    </div>

    <div class="quiz-list">
      <div v-for="(q, qIdx) in quizzes" :key="q.id" class="quiz-item">
        <div class="q-stem-row">
          <div class="q-stem">{{ qIdx + 1 }}. {{ q.question }}</div>
          <span
            v-if="submitted"
            class="q-status"
            :class="selected[q.id] === q.answerIndex ? 'ok' : 'err'"
          >
            {{ selected[q.id] === q.answerIndex ? '答对' : '答错' }}
          </span>
        </div>
        <div class="q-options">
          <button
            v-for="(opt, idx) in q.options"
            :key="idx"
            class="opt-btn"
            :class="{
              chosen: selected[q.id] === idx,
              correct: submitted && idx === q.answerIndex,
              wrong: submitted && selected[q.id] === idx && idx !== q.answerIndex,
              locked: submitted
            }"
            @click="pick(q.id, idx)"
          >
            <span class="opt-letter">{{ String.fromCharCode(65 + idx) }}</span>
            <span class="opt-text">{{ opt }}</span>
            <CheckCircle2 v-if="submitted && idx === q.answerIndex" :size="15" class="status-ok apple-pop" />
            <XCircle
              v-else-if="submitted && selected[q.id] === idx && idx !== q.answerIndex"
              :size="15"
              class="status-err apple-pop"
            />
          </button>
        </div>
        <div class="collapse-grid" :class="{ open: submitted }">
          <div class="collapse-inner">
            <div class="q-explain">
              <strong>答案解析（正确选项 {{ String.fromCharCode(65 + q.answerIndex) }}）：</strong>{{ q.explanation }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="quiz-actions">
      <button v-if="!submitted" class="btn btn-primary" :disabled="submitting" @click="handleSubmit">
        {{ submitting ? '批阅中...' : '提交并批阅' }}
      </button>
      <button v-else class="btn" @click="resetQuiz">
        <RotateCcw :size="14" />
        <span>重新刷题巩固</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.quiz-box {
  padding: 20px 22px;
}

.quiz-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 14px;
}

.quiz-title-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
}

.quiz-title-wrap h3 {
  margin: 0;
  font-size: 16px;
}

.accent-icon {
  color: var(--accent);
}

.progress-count {
  font-size: 12px;
  font-family: var(--font-mono);
  color: var(--text-muted);
}

.result-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 13px;
  border-radius: 9px;
  font-size: 13px;
  margin-bottom: 16px;
}

.result-banner.perfect {
  background: var(--success-soft);
  color: var(--success);
  border: 1px solid rgba(15, 118, 110, 0.22);
}

.result-banner.review {
  background: var(--warning-soft);
  color: var(--warning);
  border: 1px solid rgba(180, 83, 9, 0.22);
}

.quiz-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.q-stem-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 10px;
}

.q-stem {
  font-weight: 600;
  font-size: 14.5px;
  line-height: 1.5;
}

.q-status {
  flex-shrink: 0;
  font-size: 11.5px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 99px;
}

.q-status.ok {
  background: var(--success-soft);
  color: var(--success);
}

.q-status.err {
  background: var(--danger-soft);
  color: var(--danger);
}

.q-options {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.opt-btn {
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
    background-color var(--dur-fast) var(--ease-apple);
}

.opt-btn.locked {
  cursor: default;
}

.opt-btn:not(.locked):hover {
  border-color: var(--accent);
}

.opt-btn:not(.locked):active {
  transform: scale(0.99);
}

.opt-btn.chosen {
  border-color: var(--accent);
  background: var(--accent-soft);
}

.opt-btn.correct {
  border-color: var(--success);
  background: var(--success-soft);
}

.opt-btn.wrong {
  border-color: var(--danger);
  background: var(--danger-soft);
}

.opt-letter {
  width: 22px;
  height: 22px;
  border-radius: 6px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 12px;
  flex-shrink: 0;
}

.opt-text {
  flex: 1;
}

.status-ok {
  color: var(--success);
  flex-shrink: 0;
}

.status-err {
  color: var(--danger);
  flex-shrink: 0;
}

.q-explain {
  margin-top: 10px;
  padding: 10px 12px;
  border-radius: 8px;
  background: var(--bg-subtle);
  font-size: 13px;
  color: var(--text-secondary);
  line-height: 1.55;
}

.quiz-actions {
  margin-top: 18px;
  display: flex;
  justify-content: flex-end;
}
</style>
