<!-- frontend/src/App.vue -->
<template>
  <nav v-if="isAuthenticated" class="navbar">
    <div class="nav-container">
      <router-link to="/" class="logo">📚 CursosApp</router-link>
      <div class="nav-links">
        <router-link to="/courses">Cursos</router-link>
        <router-link to="/perfil">
          {{ fullName || 'Mi Perfil' }}
        </router-link>
        <router-link v-if="isAdmin" to="/admin">Admin</router-link>
        <button @click="logout" class="logout-link">Cerrar Sesión</button>
      </div>
    </div>
  </nav>
  
  <router-view />
</template>

<script setup>
import { useRouter } from 'vue-router';
import { useAuthStore } from './stores/auth';
import { storeToRefs } from 'pinia';

const router = useRouter();
const authStore = useAuthStore();
const { isAuthenticated, isAdmin, fullName } = storeToRefs(authStore);

const logout = () => {
  authStore.logout();
  router.push('/login');
};
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
  background: #f5f5f5;
}
.navbar {
  background: linear-gradient(135deg, #42b983, #2c3e50);
  padding: 1rem 2rem;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}
.nav-container {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.logo {
  color: white;
  font-size: 1.5rem;
  font-weight: bold;
  text-decoration: none;
}
.logo:hover {
  opacity: 0.9;
}
.nav-links {
  display: flex;
  gap: 1.5rem;
  align-items: center;
}
.nav-links a {
  color: white;
  text-decoration: none;
  transition: opacity 0.2s;
}
.nav-links a:hover {
  opacity: 0.8;
  text-decoration: underline;
}
.logout-link {
  background: none;
  border: none;
  color: white;
  cursor: pointer;
  font-size: 1rem;
  transition: opacity 0.2s;
}
.logout-link:hover {
  opacity: 0.8;
  text-decoration: underline;
}
</style>