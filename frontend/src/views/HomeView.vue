<!-- frontend/src/views/HomeView.vue -->
<template>
  <div class="container">
    <div class="card">
      <h1>Sistema de Cursos</h1>
      <p v-if="isAuthenticated" class="welcome">
        Bienvenido{{ fullName ? ', ' + fullName : '' }}!
      </p>
      <p v-else>Bienvenido al sistema de gestión de cursos</p>
      
      <div v-if="!isAuthenticated" class="buttons">
        <router-link to="/login" class="btn btn-primary">Iniciar Sesión</router-link>
        <router-link to="/register" class="btn btn-secondary">Registrarse</router-link>
      </div>
      
      <div v-else class="buttons">
        <router-link to="/courses" class="btn btn-primary">Ver Cursos</router-link>
        <router-link to="/perfil" class="btn btn-secondary">Mi Perfil</router-link>
        <router-link v-if="isAdmin" to="/admin" class="btn btn-admin">Panel Admin</router-link>
        <button @click="logout" class="btn btn-danger">Cerrar Sesión</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { storeToRefs } from 'pinia';

const router = useRouter();
const authStore = useAuthStore();
const { isAuthenticated, isAdmin, fullName } = storeToRefs(authStore);

const logout = () => {
  authStore.logout();
  router.push('/login');
};
</script>

<style scoped>
.container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
 background: linear-gradient(135deg, #2c3e50 0%, #27ae60 100%);
}
.card {
  background: white;
  padding: 2.5rem;
  border-radius: 16px;
  box-shadow: 0 10px 40px rgba(0,0,0,0.1);
  text-align: center;
  width: 100%;
  max-width: 500px;
}
h1 {
  color: #42b983;
  margin-bottom: 0.5rem;
  font-size: 2rem;
}
.welcome {
  color: #666;
  font-size: 1.1rem;
  margin-bottom: 1.5rem;
}
.buttons {
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-top: 2rem;
  flex-wrap: wrap;
}
.btn {
  padding: 0.75rem 1.5rem;
  text-decoration: none;
  border-radius: 8px;
  cursor: pointer;
  border: none;
  font-size: 1rem;
  transition: all 0.2s;
}
.btn-primary {
  background: #42b983;
  color: white;
}
.btn-primary:hover {
  background: #3aa876;
  transform: translateY(-2px);
}
.btn-secondary {
  background: #6c757d;
  color: white;
}
.btn-secondary:hover {
  background: #5a6268;
  transform: translateY(-2px);
}
.btn-admin {
  background: #e74c3c;
  color: white;
}
.btn-admin:hover {
  background: #c0392b;
  transform: translateY(-2px);
}
.btn-danger {
  background: #dc3545;
  color: white;
}
.btn-danger:hover {
  background: #c82333;
  transform: translateY(-2px);
}
</style>