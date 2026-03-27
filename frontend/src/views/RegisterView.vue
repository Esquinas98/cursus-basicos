<!-- frontend/src/views/RegisterView.vue -->
<template>
  <div class="container">
    <div class="card">
      <h2>Registrarse</h2>
      
      <form @submit.prevent="handleRegister">
        <div class="form-row">
          <div class="form-group">
            <label>Nombre</label>
            <input 
              type="text" 
              v-model="firstName" 
              required
              placeholder="Tu nombre"
            />
          </div>
          
          <div class="form-group">
            <label>Apellido</label>
            <input 
              type="text" 
              v-model="lastName" 
              required
              placeholder="Tu apellido"
            />
          </div>
        </div>
        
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
            placeholder="Mínimo 6 caracteres"
          />
        </div>
        
        <div v-if="error" class="error">
          {{ error }}
        </div>
        
        <div v-if="success" class="success">
          {{ success }}
        </div>
        
        <button type="submit" :disabled="isLoading">
          {{ isLoading ? 'Cargando...' : 'Registrarse' }}
        </button>
      </form>
      
      <p class="link">
        ¿Ya tienes cuenta? 
        <router-link to="/login">Inicia sesión aquí</router-link>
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

const firstName = ref('');
const lastName = ref('');
const email = ref('');
const password = ref('');
const error = ref('');
const success = ref('');
const isLoading = ref(false);

const handleRegister = async () => {
  error.value = '';
  success.value = '';
  isLoading.value = true;
  
  const result = await authStore.register(
    firstName.value, 
    lastName.value, 
    email.value, 
    password.value
  );
  
  if (result.success) {
    success.value = 'Usuario creado exitosamente. Ahora puedes iniciar sesión.';
    setTimeout(() => {
      router.push('/login');
    }, 2000);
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
  max-width: 450px;
}
h2 {
  text-align: center;
  margin-bottom: 1.5rem;
  color: #333;
}
.form-row {
  display: flex;
  gap: 1rem;
}
.form-group {
  flex: 1;
  margin-bottom: 1rem;
}
label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: bold;
  color: #555;
}
input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
  transition: border-color 0.2s;
}
input:focus {
  outline: none;
  border-color: #42b983;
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
  transition: background 0.2s;
}
button:hover {
  background: #3aa876;
}
button:disabled {
  background: #ccc;
  cursor: not-allowed;
}
.error {
  color: #e74c3c;
  margin-bottom: 1rem;
  text-align: center;
  font-size: 0.9rem;
}
.success {
  color: #42b983;
  margin-bottom: 1rem;
  text-align: center;
  font-size: 0.9rem;
}
.link {
  text-align: center;
  margin-top: 1rem;
  color: #666;
}
.link a {
  color: #42b983;
  text-decoration: none;
}
.link a:hover {
  text-decoration: underline;
}
</style>