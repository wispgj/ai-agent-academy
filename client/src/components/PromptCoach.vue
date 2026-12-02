<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { Check, ChevronDown, Copy, Sparkles } from 'lucide-vue-next';
import type { ChapterMeta, Lesson, QuizSubmission } from '@shared/types';
import { buildDynamicCoachPrompt } from '@shared/curriculum/coachPromptBuilder';
import { notify } from '@/stores/appStore';

const props = defineProps<{
  lesson: Lesson;
  chapterMeta?: ChapterMeta;
  quizResult?: QuizSubmission;
}>();

const copied = ref(false);
const expanded = ref(false);

watch(
  () => props.lesson.id,
  () => {
    expanded.value = false;
    copied.value = false;
  }
);

const coachBundle = computed(() =>
  buildDynamicCoachPrompt({
    lesson: props.lesson,
    chapterMeta: props.chapterMeta,
    quizResult: props.quizResult
  })
);

function copyPrompt() {
  navigator.clipboard.writeText(coachBundle.value.prompt).then(() => {
    copied.value = true;
    notify('已复制动态陪练提示词，可直接粘贴给本地 Coding Agent', 'success');
    window.setTimeout(() => {
      copied.value = false;
    }, 2000);
  });
}
</script>

<template>
  <div class="coach-card card">
    <div class="coach-head">
      <div class="coach-title">
        <Sparkles :size="16" class="purple-icon" />
        <h3>Coding Agent 动态陪练 Prompt</h3>
        <span class="coach-sub">AGY / Claude Code / Codex</span>
      </div>
      <div class="coach-actions">
        <button class="btn btn-sm" @click="expanded = !expanded">
          <ChevronDown :size="14" class="chevron-rot-down" :class="{ open: expanded }" />
          <span>{{ expanded ? '收起提示词' : '预览提示词' }}</span>
        </button>
        <button class="btn btn-primary btn-sm" @click="copyPrompt">
          <Check v-if="copied" :size="14" class="apple-pop" />
          <Copy v-else :size="14" />
          <span>{{ copied ? '已复制' : '一键复制陪练词' }}</span>
        </button>
      </div>
    </div>

    <div class="context-pills">
      <span class="badge badge-accent">第 {{ lesson.chapter }} 章 · {{ lesson.code }}</span>
      <span class="badge">{{ coachBundle.practice.filePath }}</span>
      <span v-if="coachBundle.wrongQuizzes.length > 0" class="badge badge-warning">
        已注入 {{ coachBundle.wrongQuizzes.length }} 道错题诊断
      </span>
      <span v-else-if="quizResult" class="badge badge-success">
        自测全对 · 已切高阶 Code Review
      </span>
    </div>

    <p class="coach-hint">
      复制后粘贴到 <code>{{ coachBundle.practice.repoName }}</code> 中的本地 Coding Agent，它会立刻知晓你当前的章节、代码文件与刷题薄弱点，带你做针对性深化训练与 Code Review。
    </p>

    <div class="collapse-grid" :class="{ open: expanded }">
      <div class="collapse-inner">
        <pre class="coach-body">{{ coachBundle.prompt }}</pre>
      </div>
    </div>
  </div>
</template>

<style scoped>
.coach-card {
  padding: 18px 20px;
  border-left: 3px solid var(--purple);
}

.coach-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.coach-title {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.coach-title h3 {
  margin: 0;
  font-size: 15.5px;
}

.coach-sub {
  font-size: 12px;
  color: var(--text-muted);
}

.coach-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.purple-icon {
  color: var(--purple);
}

.context-pills {
  margin-top: 10px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.coach-hint {
  margin: 10px 0 0;
  font-size: 13px;
  color: var(--text-secondary);
}

.coach-body {
  margin: 12px 0 0;
  padding: 12px 14px;
  border-radius: 9px;
  background: var(--bg-subtle);
  border: 1px solid var(--border-color);
  white-space: pre-wrap;
  word-break: break-word;
  font-family: var(--font-sans);
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-primary);
}
</style>
