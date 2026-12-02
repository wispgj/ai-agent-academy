import { createRouter, createWebHistory } from 'vue-router';
import OverviewView from '@/views/OverviewView.vue';
import LessonView from '@/views/LessonView.vue';
import PitfallsView from '@/views/PitfallsView.vue';
import LoginView from '@/views/LoginView.vue';
import { setUnauthorizedHandler } from '@/api/http';
import { appStore, bootstrapApp, checkAuthStatus } from '@/stores/appStore';

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', name: 'login', component: LoginView, meta: { public: true } },
    { path: '/', name: 'overview', component: OverviewView },
    { path: '/lesson/:id', name: 'lesson', component: LessonView },
    { path: '/pitfalls', name: 'pitfalls', component: PitfallsView },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ],
  scrollBehavior() {
    return { top: 0 };
  }
});

setUnauthorizedHandler(() => {
  appStore.auth.authenticated = false;
  appStore.auth.username = '';
  appStore.initialized = false;
  if (router.currentRoute.value.name !== 'login') {
    const redirect = router.currentRoute.value.fullPath;
    router.replace({
      name: 'login',
      query: redirect && redirect !== '/' ? { redirect } : undefined
    });
  }
});

router.beforeEach(async (to) => {
  if (!appStore.auth.checked) {
    await checkAuthStatus();
  }

  const isPublic = Boolean(to.meta.public);
  if (!isPublic && !appStore.auth.authenticated) {
    return {
      name: 'login',
      query: to.fullPath && to.fullPath !== '/' ? { redirect: to.fullPath } : undefined
    };
  }

  if (to.name === 'login' && appStore.auth.authenticated) {
    const redirect = typeof to.query.redirect === 'string' && to.query.redirect.startsWith('/') ? to.query.redirect : '/';
    return { path: redirect };
  }

  if (!isPublic && appStore.auth.authenticated && !appStore.initialized) {
    bootstrapApp();
  }

  return true;
});
