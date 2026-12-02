<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import AppSidebar from '@/components/AppSidebar.vue';
import { appStore } from '@/stores/appStore';

const route = useRoute();
const isLoginPage = computed(() => route.name === 'login');
</script>

<template>
  <div class="app-layout" :class="{ 'auth-shell': isLoginPage }">
    <AppSidebar v-if="!isLoginPage" />
    <main :class="isLoginPage ? 'auth-stage' : 'main-stage'">
      <div v-if="!isLoginPage && appStore.loading && !appStore.initialized" class="loading-box">
        正在加载课程与本地进度...
      </div>
      <router-view v-else v-slot="{ Component, route: currentRoute }">
        <transition name="apple-page" mode="out-in">
          <component :is="Component" :key="String(currentRoute.name ?? currentRoute.path)" />
        </transition>
      </router-view>
    </main>
    <transition name="apple-toast">
      <div v-if="appStore.toast.visible" class="toast" :class="`toast-${appStore.toast.kind}`">
        {{ appStore.toast.text }}
      </div>
    </transition>
  </div>
</template>

<style scoped>
.app-layout {
  display: flex;
  min-height: 100vh;
}

.auth-shell {
  display: block;
}

.auth-stage {
  width: 100%;
  min-height: 100vh;
}

.main-stage {
  flex: 1;
  min-width: 0;
  padding: 28px 36px 64px;
  max-width: 1200px;
  margin: 0 auto;
}

.loading-box {
  padding: 80px 0;
  text-align: center;
  color: var(--text-muted);
}

.toast {
  position: fixed;
  right: 24px;
  bottom: 24px;
  padding: 10px 16px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 500;
  box-shadow: var(--shadow-md);
  z-index: 2000;
  border: 1px solid var(--glass-border);
  background: var(--glass-bg);
  backdrop-filter: blur(16px) saturate(160%);
  -webkit-backdrop-filter: blur(16px) saturate(160%);
  color: var(--text-primary);
}

.toast-success {
  border-color: var(--success);
  color: var(--success);
}

.toast-error {
  border-color: var(--danger);
  color: var(--danger);
}

@media (max-width: 960px) {
  .app-layout {
    flex-direction: column;
  }
  .main-stage {
    padding: 20px 16px 48px;
  }
}
</style>
