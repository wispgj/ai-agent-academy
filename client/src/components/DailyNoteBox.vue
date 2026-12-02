<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue';
import type { LessonNote } from '@shared/types';
import { FileText, NotebookPen, Plus, Save } from 'lucide-vue-next';
import { saveLessonNote } from '@/stores/appStore';

const props = defineProps<{
  lessonId: number;
  note?: LessonNote;
}>();

const emit = defineEmits<{
  'open-summary': [draft: Omit<LessonNote, 'lessonId' | 'updatedAt'>];
}>();

const PRESET_TAGS = ['工具幻觉', '死循环', '上下文', 'MCP', '状态机', '评测', '流式SSE', '安全护栏', '多Agent', 'Python'];

const form = reactive({
  doneToday: '',
  pitfallFound: '',
  nextStep: '',
  markdown: '',
  tags: [] as string[]
});

const customTag = ref('');
const saving = ref(false);
const dirty = ref(false);
const lastSavedAt = ref('');
let autoSaveTimer: number | null = null;
let hydrating = false;

const displayTags = computed(() => {
  const merged = [...PRESET_TAGS];
  for (const t of form.tags) {
    if (!merged.includes(t)) merged.push(t);
  }
  return merged;
});

function clearAutoSaveTimer() {
  if (autoSaveTimer !== null) {
    window.clearTimeout(autoSaveTimer);
    autoSaveTimer = null;
  }
}

function buildPayload(): Omit<LessonNote, 'lessonId' | 'updatedAt'> {
  return {
    doneToday: form.doneToday,
    pitfallFound: form.pitfallFound,
    nextStep: form.nextStep,
    markdown: form.markdown,
    tags: [...form.tags]
  };
}

function formatTime(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('zh-CN', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function hydrateFromProps() {
  hydrating = true;
  clearAutoSaveTimer();
  form.doneToday = props.note?.doneToday ?? '';
  form.pitfallFound = props.note?.pitfallFound ?? '';
  form.nextStep = props.note?.nextStep ?? '';
  form.markdown = props.note?.markdown ?? '';
  form.tags = props.note?.tags ? [...props.note.tags] : [];
  lastSavedAt.value = props.note?.updatedAt ?? '';
  dirty.value = false;
  hydrating = false;
}

watch(
  () => props.lessonId,
  (nextId, prevId) => {
    if (prevId && dirty.value) {
      clearAutoSaveTimer();
      saveLessonNote(prevId, buildPayload(), { silent: true });
    }
    hydrateFromProps();
  },
  { immediate: true }
);

watch(
  () => props.note?.updatedAt,
  (updatedAt) => {
    if (!dirty.value && updatedAt && updatedAt !== lastSavedAt.value) {
      hydrateFromProps();
    }
  }
);

function scheduleAutoSave() {
  if (hydrating) return;
  dirty.value = true;
  clearAutoSaveTimer();
  autoSaveTimer = window.setTimeout(() => {
    performSave(true);
  }, 1200);
}

watch(
  () => [form.doneToday, form.pitfallFound, form.nextStep, form.markdown, form.tags.join(',')],
  () => {
    scheduleAutoSave();
  }
);

function toggleTag(tag: string) {
  if (form.tags.includes(tag)) {
    form.tags = form.tags.filter((t) => t !== tag);
  } else {
    form.tags = [...form.tags, tag];
  }
}

function addCustomTag() {
  const cleaned = customTag.value.trim().replace(/^#+/, '');
  if (!cleaned) return;
  if (!form.tags.includes(cleaned)) {
    form.tags = [...form.tags, cleaned];
  }
  customTag.value = '';
}

async function performSave(silent: boolean) {
  clearAutoSaveTimer();
  saving.value = true;
  const ok = await saveLessonNote(props.lessonId, buildPayload(), { silent });
  saving.value = false;
  if (ok) {
    dirty.value = false;
    lastSavedAt.value = new Date().toISOString();
  }
}

function handleKeydown(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
    e.preventDefault();
    performSave(false);
  }
}

function openSummary() {
  if (dirty.value) {
    performSave(true);
  }
  emit('open-summary', buildPayload());
}

onBeforeUnmount(() => {
  clearAutoSaveTimer();
  if (dirty.value) {
    saveLessonNote(props.lessonId, buildPayload(), { silent: true });
  }
});
</script>

<template>
  <div class="note-card card" @keydown="handleKeydown">
    <div class="note-head">
      <div class="note-title">
        <NotebookPen :size="17" class="success-icon" />
        <h3>陪练笔记本 & 踩坑复盘</h3>
        <span class="save-status">
          <template v-if="saving">正在保存...</template>
          <template v-else-if="dirty">待自动保存（Ctrl+S 立即保存）</template>
          <template v-else-if="lastSavedAt">已保存 {{ formatTime(lastSavedAt) }}</template>
          <template v-else>输入内容将自动保存</template>
        </span>
      </div>
      <div class="note-actions">
        <button class="btn btn-sm" @click="openSummary">
          <FileText :size="14" />
          <span>一键汇总</span>
        </button>
        <button class="btn btn-success btn-sm" :disabled="saving" @click="performSave(false)">
          <Save :size="14" />
          <span>{{ saving ? '保存中...' : '保存' }}</span>
        </button>
      </div>
    </div>

    <div class="tag-row">
      <button
        v-for="tag in displayTags"
        :key="tag"
        class="tag-chip"
        :class="{ active: form.tags.includes(tag) }"
        @click="toggleTag(tag)"
      >
        #{{ tag }}
      </button>
      <div class="custom-tag-wrap">
        <input
          v-model="customTag"
          class="custom-tag-input"
          placeholder="+ 自定义标签"
          @keydown.enter.prevent="addCustomTag"
        />
        <button v-if="customTag.trim()" class="add-tag-btn" title="添加标签" @click="addCustomTag">
          <Plus :size="12" />
        </button>
      </div>
    </div>

    <div class="three-lines">
      <label class="field">
        <span>1. 本次跑通</span>
        <input v-model="form.doneToday" class="input" placeholder="今天在本地跑通的核心逻辑..." />
      </label>
      <label class="field">
        <span>2. 踩过的坑</span>
        <input v-model="form.pitfallFound" class="input" placeholder="遇到的报错、幻觉或边界坑..." />
      </label>
      <label class="field">
        <span>3. 下一步</span>
        <input v-model="form.nextStep" class="input" placeholder="下次继续优化或加练的方向..." />
      </label>
    </div>

    <label class="field md-field">
      <span>随手记笔记（支持 Markdown · 与 Coding Agent 陪练时随时记录）</span>
      <textarea
        v-model="form.markdown"
        class="textarea md-area"
        rows="6"
        placeholder="记录陪练对话里的关键启发、Code Review 意见、代码对比或排障结论..."
      />
    </label>
  </div>
</template>

<style scoped>
.note-card {
  padding: 18px 20px;
}

.note-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.note-title {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.note-title h3 {
  margin: 0;
  font-size: 15.5px;
}

.save-status {
  font-size: 11.5px;
  color: var(--text-muted);
}

.note-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.success-icon {
  color: var(--success);
}

.tag-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 14px;
}

.tag-chip {
  padding: 3px 9px;
  border-radius: 99px;
  border: 1px solid var(--border-color);
  background: var(--bg-page);
  font-size: 12px;
  color: var(--text-secondary);
  cursor: pointer;
  transition:
    transform var(--dur-instant) var(--ease-apple),
    border-color var(--dur-fast) var(--ease-apple),
    background-color var(--dur-fast) var(--ease-apple),
    color var(--dur-fast) var(--ease-apple);
}

.tag-chip:active {
  transform: scale(0.95);
}

.tag-chip.active {
  background: var(--accent-soft);
  border-color: var(--accent);
  color: var(--accent);
  font-weight: 600;
}

.custom-tag-wrap {
  display: inline-flex;
  align-items: center;
  gap: 3px;
}

.custom-tag-input {
  width: 96px;
  padding: 3px 8px;
  border-radius: 99px;
  border: 1px dashed var(--border-strong);
  background: transparent;
  font-size: 12px;
  color: var(--text-secondary);
  outline: none;
  transition:
    width var(--dur-fast) var(--ease-apple),
    border-color var(--dur-fast) var(--ease-apple);
}

.custom-tag-input:focus {
  width: 130px;
  border-style: solid;
  border-color: var(--accent);
  color: var(--text-primary);
}

.add-tag-btn {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 1px solid var(--accent);
  background: var(--accent-soft);
  color: var(--accent);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.three-lines {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 10px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 12.5px;
  color: var(--text-secondary);
  font-weight: 500;
}

.md-field {
  margin-top: 14px;
}

.md-area {
  resize: vertical;
  line-height: 1.65;
}
</style>
