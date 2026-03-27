<!-- src/views/LoginView.vue -->
<template>
  <div class="container">
    <div class="card">
      <h2>Iniciar Sesión</h2>
      
      <form @submit.prevent="handleLogin">
        <div class="form-group">
          <label>Email</label>
          <input 
            type="email" 
            v-model="email" 
            required
            placeholder="usuario@ejemplo.com"
          />
        </div>
        
        <div class="form-group">
          <label>Contraseña</label>
          <input 
            type="password" 
            v-model="password" 
            required
            placeholder="******"
          />
        </div>
        
        <div v-if="error" class="error">
          {{ error }}
        </div>
        
        <button type="submit" :disabled="isLoading">
          {{ isLoading ? 'Cargando...' : 'Ingresar' }}
        </button>
      </form>
      
      <p class="link">
        ¿No tienes cuenta? 
        <router-link to="/register">Regístrate aquí</router-link>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const router = useRouter();
const authStore = useAuthStore();

const email = ref('');
const password = ref('');
const error = ref('');
const isLoading = ref(false);

const handleLogin = async () => {
  error.value = '';
  isLoading.value = true;
  
  const result = await authStore.login(email.value, password.value);
  
  if (result.success) {
    router.push('/perfil');
  } else {
    error.value = result.message;
  }
  
  isLoading.value = false;
};
</script>

<style scoped>
.container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: #f5f5f5;
}
.card {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  width: 100%;
  max-width: 400px;
}
h2 {
  text-align: center;
  margin-bottom: 1.5rem;
}
.form-group {
  margin-bottom: 1rem;
}
label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: bold;
}
input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}
button {
  width: 100%;
  padding: 0.75rem;
  background: #42b983;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  cursor: pointer;
}
button:hover {
  background: #3aa876;
}
button:disabled {
  background: #ccc;
  cursor: not-allowed;
}
.error {
  color: red;
  margin-bottom: 1rem;
  text-align: center;
}
.link {
  text-align: center;
  margin-top: 1rem;
}
.link a {
  color: #42b983;
  text-decoration: none;
}
</style>