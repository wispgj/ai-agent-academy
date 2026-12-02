<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { Check, Copy, Download, ExternalLink, NotebookPen, Search } from 'lucide-vue-next';
import { hasNoteContent } from '@shared/curriculum/notesSummary';
import { api } from '@/api/endpoints';
import { appStore, notify } from '@/stores/appStore';

const router = useRouter();
const keyword = ref('');
const activeTag = ref('');
const exporting = ref(false);
const copying = ref(false);
const copied = ref(false);

const lessonMap = computed(() => {
  const m = new Map<number, { code: string; title: string; phase: number; chapter: number }>();
  for (const l of appStore.curriculum?.lessons ?? []) {
    m.set(l.id, { code: l.code, title: l.title, phase: l.phase, chapter: l.chapter });
  }
  return m;
});

const allNotes = computed(() =>
  Object.values(appStore.notes)
    .filter((n) => hasNoteContent(n))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
);

const allTags = computed(() => {
  const set = new Set<string>();
  for (const n of allNotes.value) {
    for (const t of n.tags) set.add(t);
  }
  return Array.from(set);
});

const filteredNotes = computed(() => {
  const q = keyword.value.trim().toLowerCase();
  return allNotes.value.filter((n) => {
    if (activeTag.value && !n.tags.includes(activeTag.value)) return false;
    if (!q) return true;
    const meta = lessonMap.value.get(n.lessonId);
    const haystack = [
      meta?.code ?? '',
      meta?.title ?? '',
      meta ? `第${meta.chapter}章 第 ${meta.chapter} 章` : '',
      n.doneToday,
      n.pitfallFound,
      n.nextStep,
      n.markdown,
      n.tags.join(' ')
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
});

async function handleCopySummary() {
  copying.value = true;
  const res = await api.exportNotesMarkdown();
  copying.value = false;
  if (res.code !== 200 || !res.data) {
    notify(res.message || '生成汇总失败', 'error');
    return;
  }
  navigator.clipboard.writeText(res.data.content).then(() => {
    copied.value = true;
    notify('已一键复制全站笔记与踩坑汇总 Markdown', 'success');
    window.setTimeout(() => {
      copied.value = false;
    }, 2000);
  });
}

async function handleExport() {
  exporting.value = true;
  const res = await api.exportNotesMarkdown();
  exporting.value = false;
  if (res.code !== 200 || !res.data) {
    notify(res.message || '导出失败', 'error');
    return;
  }
  const blob = new Blob([res.data.content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = res.data.filename;
  a.click();
  URL.revokeObjectURL(url);
  notify('已导出个人《Agent 踩坑手册》Markdown！', 'success');
}
</script>

<template>
  <div class="pitfalls-page">
    <header class="page-head card">
      <div class="title-row">
        <NotebookPen :size="19" class="success-icon" />
        <h1>踩坑手册</h1>
        <span class="badge badge-success">{{ allNotes.length }} 篇</span>
      </div>
      <div class="head-actions">
        <button class="btn btn-sm" :disabled="copying || !allNotes.length" @click="handleCopySummary">
          <Check v-if="copied" :size="14" class="apple-pop" />
          <Copy v-else :size="14" />
          <span>{{ copied ? '已复制汇总' : copying ? '汇总中...' : '一键复制汇总' }}</span>
        </button>
        <button class="btn btn-primary btn-sm" :disabled="exporting || !allNotes.length" @click="handleExport">
          <Download :size="14" />
          <span>{{ exporting ? '导出中...' : '导出 Markdown' }}</span>
        </button>
      </div>
    </header>

    <div class="filter-bar card">
      <div class="search-box">
        <Search :size="15" class="search-icon" />
        <input v-model="keyword" class="input search-input" placeholder="检索关键词、章节或标签..." />
      </div>
      <div v-if="allTags.length" class="tag-filter">
        <button class="tag-btn" :class="{ active: activeTag === '' }" @click="activeTag = ''">全部</button>
        <button
          v-for="tag in allTags"
          :key="tag"
          class="tag-btn"
          :class="{ active: activeTag === tag }"
          @click="activeTag = tag"
        >
          #{{ tag }}
        </button>
      </div>
    </div>

    <div v-if="!filteredNotes.length" class="empty-box card">
      <p v-if="!allNotes.length">暂无学习笔记，在课程第 3 步「陪练与笔记」中记录后会自动汇聚于此。</p>
      <p v-else>没有匹配的笔记。</p>
      <button v-if="!allNotes.length" class="btn btn-primary btn-sm" @click="router.push('/lesson/1')">
        前往 L01
      </button>
    </div>

    <div class="note-list">
      <article v-for="note in filteredNotes" :key="note.lessonId" class="note-item card">
        <div class="item-head">
          <div class="item-title-wrap">
            <span class="badge badge-accent">{{ lessonMap.get(note.lessonId)?.code ?? `L${note.lessonId}` }}</span>
            <span v-if="lessonMap.get(note.lessonId)" class="badge">第 {{ lessonMap.get(note.lessonId)?.chapter }} 章</span>
            <h3>{{ lessonMap.get(note.lessonId)?.title ?? `第 ${note.lessonId} 课` }}</h3>
          </div>
          <button class="btn btn-sm" @click="router.push(`/lesson/${note.lessonId}`)">
            <span>回原课</span>
            <ExternalLink :size="13" />
          </button>
        </div>

        <div v-if="note.tags.length" class="item-tags">
          <span v-for="t in note.tags" :key="t" class="badge">#{{ t }}</span>
        </div>

        <div class="item-lines">
          <div v-if="note.doneToday" class="line"><strong>本次跑通：</strong>{{ note.doneToday }}</div>
          <div v-if="note.pitfallFound" class="line pitfall"><strong>踩过的坑：</strong>{{ note.pitfallFound }}</div>
          <div v-if="note.nextStep" class="line"><strong>下一步：</strong>{{ note.nextStep }}</div>
        </div>

        <pre v-if="note.markdown" class="item-md">{{ note.markdown }}</pre>
        <div class="item-time">最近更新：{{ new Date(note.updatedAt).toLocaleString('zh-CN') }}</div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.pitfalls-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.page-head {
  padding: 20px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.title-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.title-row h1 {
  margin: 0;
  font-size: 20px;
}

.head-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.success-icon {
  color: var(--success);
}

.filter-bar {
  padding: 14px 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.search-box {
  position: relative;
}

.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
}

.search-input {
  padding-left: 34px;
}

.tag-filter {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tag-btn {
  padding: 4px 10px;
  border-radius: 99px;
  border: 1px solid var(--border-color);
  background: var(--bg-page);
  font-size: 12px;
  cursor: pointer;
}

.tag-btn.active {
  background: var(--accent);
  border-color: var(--accent);
  color: #fff;
}

.empty-box {
  padding: 48px 20px;
  text-align: center;
  color: var(--text-muted);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
}

.note-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.note-item {
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.item-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.item-title-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.item-title-wrap h3 {
  margin: 0;
  font-size: 15.5px;
}

.item-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.item-lines {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13.5px;
}

.line.pitfall {
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--warning-soft);
}

.item-md {
  margin: 0;
  padding: 10px 12px;
  border-radius: 8px;
  background: var(--bg-subtle);
  white-space: pre-wrap;
  font-family: var(--font-sans);
  font-size: 13px;
}

.item-time {
  font-size: 11.5px;
  color: var(--text-muted);
}
</style>
