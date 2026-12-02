<script setup lang="ts">
import type { DiagramStep } from '@shared/types';
import { ArrowRight } from 'lucide-vue-next';

defineProps<{
  steps: DiagramStep[];
}>();

const typeLabels: Record<DiagramStep['type'], string> = {
  user: '输入/触发',
  llm: '模型推理',
  tool: '工具/协议',
  guard: '工程护栏',
  output: '交付产出'
};
</script>

<template>
  <div class="flow-grid">
    <template v-for="(step, idx) in steps" :key="idx">
      <div class="flow-node" :class="`kind-${step.type}`">
        <div class="node-top">
          <span class="node-index">0{{ idx + 1 }}</span>
          <span class="node-kind">{{ typeLabels[step.type] }}</span>
        </div>
        <div class="node-label">{{ step.label }}</div>
        <div class="node-detail">{{ step.detail }}</div>
      </div>
      <div v-if="idx < steps.length - 1" class="flow-arrow">
        <ArrowRight :size="16" />
      </div>
    </template>
  </div>
</template>

<style scoped>
.flow-grid {
  display: flex;
  align-items: stretch;
  gap: 8px;
  flex-wrap: wrap;
}

.flow-node {
  flex: 1;
  min-width: 170px;
  padding: 12px 13px;
  border-radius: 10px;
  border: 1px solid var(--border-color);
  background: var(--bg-page);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.node-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11px;
}

.node-index {
  font-family: var(--font-mono);
  color: var(--text-muted);
}

.node-kind {
  padding: 1px 7px;
  border-radius: 99px;
  font-weight: 600;
}

.kind-user .node-kind {
  background: var(--bg-subtle);
  color: var(--text-secondary);
}
.kind-llm .node-kind {
  background: var(--accent-soft);
  color: var(--accent);
}
.kind-tool .node-kind {
  background: var(--purple-soft);
  color: var(--purple);
}
.kind-guard .node-kind {
  background: var(--warning-soft);
  color: var(--warning);
}
.kind-output .node-kind {
  background: var(--success-soft);
  color: var(--success);
}

.node-label {
  font-weight: 600;
  font-size: 13.5px;
  color: var(--text-primary);
}

.node-detail {
  font-size: 12.5px;
  color: var(--text-secondary);
  line-height: 1.45;
}

.flow-arrow {
  display: flex;
  align-items: center;
  color: var(--text-muted);
}
</style>
