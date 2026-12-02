<script setup lang="ts">
import { nextTick, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ArrowRight, Eye, EyeOff, Lock, Moon, Sun, User } from 'lucide-vue-next';
import { appStore, loginWithCredentials, toggleTheme } from '@/stores/appStore';

const route = useRoute();
const router = useRouter();

const username = ref('');
const password = ref('');
const remember = ref(true);
const showPassword = ref(false);
const submitting = ref(false);
const errorMsg = ref('');
const shaking = ref(false);
const passwordInputRef = ref<HTMLInputElement | null>(null);

function triggerShake() {
  shaking.value = false;
  window.requestAnimationFrame(() => {
    shaking.value = true;
  });
}

function fillDevCreds() {
  username.value = 'admin';
  password.value = 'agentcraft';
  errorMsg.value = '';
}

async function handleSubmit() {
  errorMsg.value = '';
  if (!username.value.trim() || !password.value) {
    errorMsg.value = '请输入账号和密码';
    triggerShake();
    return;
  }

  submitting.value = true;
  const result = await loginWithCredentials({
    username: username.value.trim(),
    password: password.value,
    remember: remember.value
  });
  submitting.value = false;

  if (!result.ok) {
    errorMsg.value = result.message;
    triggerShake();
    nextTick(() => {
      passwordInputRef.value?.focus();
      passwordInputRef.value?.select();
    });
    return;
  }

  const redirect =
    typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/') ? route.query.redirect : '/';
  router.replace(redirect);
}
</script>

<template>
  <div class="login-screen">
    <div class="ambient ambient-a" aria-hidden="true" />
    <div class="ambient ambient-b" aria-hidden="true" />

    <button
      class="theme-fab"
      :title="appStore.settings.theme === 'dark' ? '切换浅色' : '切换暗黑'"
      @click="toggleTheme"
    >
      <Sun v-if="appStore.settings.theme === 'dark'" :size="16" />
      <Moon v-else :size="16" />
    </button>

    <div class="login-card" :class="{ 'apple-shake': shaking }" @animationend="shaking = false">
      <div class="login-brand">
        <div class="brand-squircle">AC</div>
        <h1>AgentCraft</h1>
        <p>个人 AI Agent 工程工作台</p>
      </div>

      <form class="login-form" @submit.prevent="handleSubmit">
        <div class="input-group">
          <User :size="15" class="field-icon" />
          <input
            v-model="username"
            type="text"
            class="input login-input"
            placeholder="账号"
            autocomplete="username"
            autofocus
          />
        </div>

        <div class="input-group">
          <Lock :size="15" class="field-icon" />
          <input
            ref="passwordInputRef"
            v-model="password"
            :type="showPassword ? 'text' : 'password'"
            class="input login-input has-trail"
            placeholder="密码"
            autocomplete="current-password"
          />
          <button
            type="button"
            class="eye-btn"
            :aria-label="showPassword ? '隐藏密码' : '显示密码'"
            @click="showPassword = !showPassword"
          >
            <EyeOff v-if="showPassword" :size="15" />
            <Eye v-else :size="15" />
          </button>
        </div>

        <div class="login-options">
          <button type="button" class="switch-row" role="switch" :aria-checked="remember" @click="remember = !remember">
            <span class="apple-switch" :class="{ on: remember }">
              <span class="apple-thumb" />
            </span>
            <span>保持登录 7 天</span>
          </button>
        </div>

        <div class="collapse-grid" :class="{ open: Boolean(errorMsg) }">
          <div class="collapse-inner">
            <div class="error-banner">{{ errorMsg }}</div>
          </div>
        </div>

        <button type="submit" class="btn btn-primary submit-btn" :disabled="submitting">
          <span>{{ submitting ? '验证中...' : '登录工作台' }}</span>
          <ArrowRight v-if="!submitting" :size="15" class="submit-arrow" />
        </button>
      </form>

      <div v-if="appStore.auth.isDefaultDevCreds" class="dev-hint">
        <span>本地默认：<code>admin</code> / <code>agentcraft</code></span>
        <button type="button" class="fill-btn" @click="fillDevCreds">一键填入</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-screen {
  position: relative;
  min-height: 100vh;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  overflow: hidden;
  background: var(--bg-page);
}

.ambient {
  position: absolute;
  border-radius: 50%;
  filter: blur(88px);
  pointer-events: none;
  opacity: 0.45;
}

.ambient-a {
  width: 440px;
  height: 440px;
  top: -120px;
  left: calc(50% - 380px);
  background: radial-gradient(circle, rgba(59, 91, 219, 0.24), transparent 70%);
}

.ambient-b {
  width: 380px;
  height: 380px;
  bottom: -100px;
  right: calc(50% - 360px);
  background: radial-gradient(circle, rgba(15, 118, 110, 0.18), transparent 70%);
}

.theme-fab {
  position: fixed;
  top: 22px;
  right: 22px;
  width: 38px;
  height: 38px;
  border-radius: 999px;
  border: 1px solid var(--glass-border);
  background: var(--glass-bg);
  backdrop-filter: blur(16px) saturate(160%);
  -webkit-backdrop-filter: blur(16px) saturate(160%);
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: var(--shadow-sm);
  z-index: 10;
  transition:
    transform var(--dur-instant) var(--ease-apple),
    border-color var(--dur-fast) var(--ease-apple),
    color var(--dur-fast) var(--ease-apple);
}

.theme-fab:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.theme-fab:active {
  transform: scale(0.92);
}

.login-card {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 380px;
  padding: 32px 28px 26px;
  border-radius: 20px;
  border: 1px solid var(--glass-border);
  background: var(--glass-bg);
  backdrop-filter: blur(22px) saturate(160%);
  -webkit-backdrop-filter: blur(22px) saturate(160%);
  box-shadow: var(--shadow-md);
}

.login-brand {
  text-align: center;
  margin-bottom: 24px;
}

.brand-squircle {
  width: 52px;
  height: 52px;
  margin: 0 auto 12px;
  border-radius: 15px;
  background: linear-gradient(145deg, var(--accent), var(--accent-hover));
  color: #fff;
  font-weight: 700;
  font-size: 18px;
  letter-spacing: 0.5px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 20px rgba(59, 91, 219, 0.25);
}

.login-brand h1 {
  margin: 0 0 4px;
  font-size: 21px;
  letter-spacing: -0.02em;
}

.login-brand p {
  margin: 0;
  font-size: 13px;
  color: var(--text-muted);
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.input-group {
  position: relative;
}

.field-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  pointer-events: none;
}

.login-input {
  padding: 10px 12px 10px 36px;
  border-radius: 11px;
  background: var(--bg-card);
  font-size: 14px;
}

.login-input.has-trail {
  padding-right: 38px;
}

.eye-btn {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 7px;
  background: transparent;
  color: var(--text-muted);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition:
    transform var(--dur-instant) var(--ease-apple),
    color var(--dur-fast) var(--ease-apple);
}

.eye-btn:hover {
  color: var(--text-primary);
}

.eye-btn:active {
  transform: translateY(-50%) scale(0.9);
}

.login-options {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 2px;
}

.switch-row {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 0;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-size: 12.5px;
  cursor: pointer;
}

.apple-switch {
  position: relative;
  width: 34px;
  height: 20px;
  border-radius: 999px;
  background: var(--border-strong);
  transition: background-color var(--dur-base) var(--ease-apple);
}

.apple-switch.on {
  background: var(--accent);
}

.apple-thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.22);
  transition: transform var(--dur-base) var(--ease-spring);
}

.apple-switch.on .apple-thumb {
  transform: translateX(14px);
}

.error-banner {
  padding: 8px 11px;
  border-radius: 9px;
  background: var(--danger-soft);
  border: 1px solid rgba(190, 18, 60, 0.2);
  color: var(--danger);
  font-size: 12.5px;
  text-align: center;
}

.submit-btn {
  width: 100%;
  padding: 11px 16px;
  border-radius: 11px;
  font-size: 14px;
  font-weight: 600;
  margin-top: 2px;
}

.submit-arrow {
  transition: transform var(--dur-fast) var(--ease-apple);
}

.submit-btn:hover:not(:disabled) .submit-arrow {
  transform: translateX(3px);
}

.dev-hint {
  margin-top: 18px;
  padding-top: 14px;
  border-top: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
  color: var(--text-muted);
}

.fill-btn {
  padding: 3px 9px;
  border-radius: 7px;
  border: 1px solid var(--border-color);
  background: var(--bg-card);
  color: var(--accent);
  font-size: 11.5px;
  font-weight: 500;
  cursor: pointer;
  transition:
    transform var(--dur-instant) var(--ease-apple),
    border-color var(--dur-fast) var(--ease-apple);
}

.fill-btn:hover {
  border-color: var(--accent);
}

.fill-btn:active {
  transform: scale(0.95);
}
</style>
