// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('../views/HomeView.vue')
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('../views/LoginView.vue'),
    meta: { requiresGuest: true }
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('../views/RegisterView.vue'),
    meta: { requiresGuest: true }
  },
  {
    path: '/perfil',
    name: 'perfil',
    component: () => import('../views/PerfilView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/admin',
    name: 'admin',
    component: () => import('../views/AdminView.vue'),
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/courses',
    name: 'courses',
    component: () => import('../views/CoursesView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/courses/:id',
    name: 'course',
    component: () => import('../views/CourseView.vue'),
    meta: { requiresAuth: true }
  },

  {

  path: '/courses/:courseId/lessons/:lessonId',
  name: 'lesson',
  component: () => import('../views/LessonView.vue'),
  meta: { requiresAuth: true }
}

];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// Navigation Guard
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore();
  

  if (authStore.token && !authStore.user) {
    await authStore.loadUser();
  }
  
  const isAuthenticated = authStore.isAuthenticated;
  const isAdmin = authStore.isAdmin;

 
  if (to.meta.requiresAuth && !isAuthenticated) {
    next('/login');
  }

  else if (to.meta.requiresAdmin && !isAdmin) {
    next('/');
  }

  else if (to.meta.requiresGuest && isAuthenticated) {
    next('/');
  }
  else {
    next();
  }
});

export default router;