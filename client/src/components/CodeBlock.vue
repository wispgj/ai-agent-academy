<script setup lang="ts">
import { computed, ref } from 'vue';
import hljs from 'highlight.js/lib/core';
import typescript from 'highlight.js/lib/languages/typescript';
import python from 'highlight.js/lib/languages/python';
import json from 'highlight.js/lib/languages/json';
import yaml from 'highlight.js/lib/languages/yaml';
import bash from 'highlight.js/lib/languages/bash';
import { Check, Copy } from 'lucide-vue-next';

hljs.registerLanguage('ts', typescript);
hljs.registerLanguage('py', python);
hljs.registerLanguage('json', json);
hljs.registerLanguage('yaml', yaml);
hljs.registerLanguage('bash', bash);

const props = defineProps<{
  filename: string;
  language: 'ts' | 'py' | 'json' | 'yaml' | 'bash';
  caption?: string;
  code: string;
}>();

const copied = ref(false);

const highlighted = computed(() => {
  const validLang = hljs.getLanguage(props.language) ? props.language : 'ts';
  return hljs.highlight(props.code, { language: validLang }).value;
});

function copyCode() {
  navigator.clipboard.writeText(props.code).then(() => {
    copied.value = true;
    window.setTimeout(() => {
      copied.value = false;
    }, 1800);
  });
}
</script>

<template>
  <div class="code-shell">
    <div class="code-header">
      <div class="code-meta">
        <span class="file-dot" />
        <span class="file-name">{{ filename }}</span>
        <span class="lang-tag">{{ language.toUpperCase() }}</span>
      </div>
      <button class="copy-btn" @click="copyCode">
        <Check v-if="copied" :size="13" />
        <Copy v-else :size="13" />
        <span>{{ copied ? '已复制' : '复制代码' }}</span>
      </button>
    </div>
    <pre class="code-body"><code class="hljs" v-html="highlighted" /></pre>
    <div v-if="caption" class="code-caption">{{ caption }}</div>
  </div>
</template>

<style scoped>
.code-shell {
  border-radius: var(--radius-md);
  overflow: hidden;
  border: 1px solid var(--border-color);
  background: var(--bg-code);
}

.code-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 14px;
  background: rgba(255, 255, 255, 0.04);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.code-meta {
  display: flex;
  align-items: center;
  gap: 8px;
}

.file-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #748ffc;
}

.file-name {
  font-family: var(--font-mono);
  font-size: 12px;
  color: #cbd5e1;
}

.lang-tag {
  font-size: 10.5px;
  padding: 1px 6px;
  border-radius: 4px;
  background: rgba(116, 143, 252, 0.2);
  color: #a5b4fc;
}

.copy-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 9px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.06);
  color: #e2e8f0;
  font-size: 12px;
  cursor: pointer;
}

.copy-btn:hover {
  background: rgba(255, 255, 255, 0.12);
}

.code-body {
  margin: 0;
  padding: 14px 16px;
  overflow-x: auto;
  font-family: var(--font-mono);
  font-size: 13px;
  line-height: 1.6;
}

.code-caption {
  padding: 8px 14px;
  font-size: 12.5px;
  color: #94a3b8;
  background: rgba(255, 255, 255, 0.03);
  border-top: 1px solid rgba(255, 255, 255, 0.07);
}
</style>
