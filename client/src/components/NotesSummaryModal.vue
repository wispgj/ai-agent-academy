<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { Check, Copy, Download, ExternalLink, FileText, X } from 'lucide-vue-next';
import type { ChapterMeta, Lesson, LessonNote } from '@shared/types';
import {
  buildAllNotesSummaryMarkdown,
  buildSingleLessonNoteMarkdown,
  hasNoteContent
} from '@shared/curriculum/notesSummary';
import { appStore, notify } from '@/stores/appStore';

const props = defineProps<{
  visible: boolean;
  lesson: Lesson;
  chapterMeta?: ChapterMeta;
  currentNoteDraft: Omit<LessonNote, 'lessonId' | 'updatedAt'>;
}>();

const emit = defineEmits<{
  close: [];
}>();

const router = useRouter();
const scope = ref<'lesson' | 'all'>('lesson');
const copied = ref(false);

watch(
  () => props.visible,
  (open) => {
    if (open) {
      copied.value = false;
      const mergedCurrent: LessonNote = {
        lessonId: props.lesson.id,
        ...props.currentNoteDraft,
        updatedAt: appStore.notes[String(props.lesson.id)]?.updatedAt ?? new Date().toISOString()
      };
      scope.value = hasNoteContent(mergedCurrent) ? 'lesson' : 'all';
    }
  }
);

const mergedNotesMap = computed<Record<string, LessonNote>>(() => {
  const copy = { ...appStore.notes };
  const currentDraftNote: LessonNote = {
    lessonId: props.lesson.id,
    ...props.currentNoteDraft,
    updatedAt: appStore.notes[String(props.lesson.id)]?.updatedAt ?? new Date().toISOString()
  };
  if (hasNoteContent(currentDraftNote)) {
    copy[String(props.lesson.id)] = currentDraftNote;
  }
  return copy;
});

const singleMarkdown = computed(() => {
  const note: LessonNote = {
    lessonId: props.lesson.id,
    ...props.currentNoteDraft,
    updatedAt: appStore.notes[String(props.lesson.id)]?.updatedAt ?? new Date().toISOString()
  };
  if (!hasNoteContent(note)) {
    return `# ${props.lesson.code} · ${props.lesson.title}\n\n（本课暂无笔记内容，填写后即可一键汇总）`;
  }
  return buildSingleLessonNoteMarkdown(note, props.lesson, props.chapterMeta);
});

const allSummary = computed(() =>
  buildAllNotesSummaryMarkdown({
    notes: mergedNotesMap.value,
    lessons: appStore.curriculum?.lessons ?? [],
    chapters: appStore.curriculum?.chapters ?? []
  })
);

const activeMarkdown = computed(() => (scope.value === 'lesson' ? singleMarkdown.value : allSummary.value.content));

const downloadFilename = computed(() =>
  scope.value === 'lesson' ? `${props.lesson.code}-notes.md` : 'my-ai-agent-pitfalls-handbook.md'
);

function copyMarkdown() {
  navigator.clipboard.writeText(activeMarkdown.value).then(() => {
    copied.value = true;
    notify(scope.value === 'lesson' ? '已复制本课笔记 Markdown' : '已复制全站笔记汇总 Markdown', 'success');
    window.setTimeout(() => {
      copied.value = false;
    }, 2000);
  });
}

function downloadMarkdown() {
  const blob = new Blob([activeMarkdown.value], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = downloadFilename.value;
  a.click();
  URL.revokeObjectURL(url);
  notify(`已导出 ${downloadFilename.value}`, 'success');
}

function goPitfalls() {
  emit('close');
  router.push('/pitfalls');
}
</script>

<template>
  <transition name="apple-modal">
    <div v-if="visible" class="modal-mask" @click.self="emit('close')">
      <div class="modal-card card">
        <div class="modal-head">
          <div class="head-title">
            <FileText :size="18" class="accent-icon" />
            <h3>笔记与踩坑一键汇总</h3>
          </div>
          <button class="close-btn" aria-label="关闭" @click="emit('close')">
            <X :size="18" />
          </button>
        </div>

        <div class="scope-bar">
          <div class="scope-tabs">
            <button
              class="scope-tab"
              :class="{ active: scope === 'lesson' }"
              @click="scope = 'lesson'"
            >
              本课汇总（{{ lesson.code }}）
            </button>
            <button
              class="scope-tab"
              :class="{ active: scope === 'all' }"
              @click="scope = 'all'"
            >
              全站按章汇总（{{ allSummary.count }} 篇）
            </button>
          </div>
          <button class="btn btn-sm" @click="goPitfalls">
            <span>打开踩坑手册</span>
            <ExternalLink :size="13" />
          </button>
        </div>

        <pre class="summary-preview">{{ activeMarkdown }}</pre>

        <div class="modal-foot">
          <button class="btn" @click="downloadMarkdown">
            <Download :size="14" />
            <span>导出 .md 文件</span>
          </button>
          <button class="btn btn-primary" @click="copyMarkdown">
            <Check v-if="copied" :size="14" class="apple-pop" />
            <Copy v-else :size="14" />
            <span>{{ copied ? '已复制 Markdown' : '一键复制 Markdown' }}</span>
          </button>
        </div>
      </div>
    </div>
  </transition>
</template>

<style scoped>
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
  max-width: 720px;
  max-height: 85vh;
  padding: 20px 22px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  box-shadow: var(--shadow-md);
}

.modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.head-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.head-title h3 {
  margin: 0;
  font-size: 16.5px;
}

.accent-icon {
  color: var(--accent);
}

.close-btn {
  border: none;
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
  border-radius: 7px;
  padding: 4px;
  display: inline-flex;
  transition:
    background-color var(--dur-fast) var(--ease-apple),
    color var(--dur-fast) var(--ease-apple);
}

.close-btn:hover {
  background: var(--bg-subtle);
  color: var(--text-primary);
}

.scope-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.scope-tabs {
  display: inline-flex;
  gap: 4px;
  padding: 3px;
  border-radius: 9px;
  background: var(--bg-subtle);
  border: 1px solid var(--border-color);
}

.scope-tab {
  padding: 5px 12px;
  border-radius: 7px;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  transition:
    background-color var(--dur-fast) var(--ease-apple),
    color var(--dur-fast) var(--ease-apple);
}

.scope-tab.active {
  background: var(--bg-card);
  color: var(--accent);
  font-weight: 600;
  box-shadow: var(--shadow-sm);
}

.summary-preview {
  margin: 0;
  flex: 1;
  min-height: 220px;
  max-height: 52vh;
  overflow: auto;
  padding: 14px 16px;
  border-radius: 10px;
  background: var(--bg-subtle);
  border: 1px solid var(--border-color);
  white-space: pre-wrap;
  word-break: break-word;
  font-family: var(--font-mono);
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--text-primary);
}

.modal-foot {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  flex-wrap: wrap;
}
</style>
