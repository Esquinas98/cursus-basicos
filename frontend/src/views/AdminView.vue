<template>
  <div class="container">
    <div class="card">
      <h2>📊 Panel de Administración</h2>
      
      <!-- Estadísticas -->
      <div class="stats-section">
        <h3>Estadísticas Generales</h3>
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-value">{{ stats.totalUsers || 0 }}</div>
            <div class="stat-label">Usuarios</div>
            <div class="stat-detail">👑 {{ stats.admins || 0 }} admins</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">{{ stats.totalCourses || 0 }}</div>
            <div class="stat-label">Cursos</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">{{ stats.totalEnrollments || 0 }}</div>
            <div class="stat-label">Inscripciones</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">{{ stats.totalProgress || 0 }}</div>
            <div class="stat-label">Lecciones Completadas</div>
          </div>
        </div>
      </div>
      
      <!-- Buscador en tiempo real -->
      <div class="search-section">
        <h3>🔍 Buscar Usuario</h3>
        <div class="search-box">
          <input 
            type="text" 
            v-model="searchTerm" 
            placeholder="Buscar por nombre, apellido o email..."
            @input="filterUsers"
          />
          <button @click="clearSearch" class="btn-clear">Limpiar</button>
        </div>
        
        <!-- Resultados de búsqueda en tiempo real -->
        <div v-if="searchTerm && filteredUsersList.length > 0" class="search-results">
          <div class="search-results-header">
            Resultados encontrados: {{ filteredUsersList.length }}
          </div>
          <div 
            v-for="user in filteredUsersList" 
            :key="user.id" 
            class="search-result-item"
            @click="selectUser(user)"
          >
            <div class="result-avatar">
              <img 
                v-if="user.avatar" 
                :src="`http://localhost:3000${user.avatar}`" 
                class="result-avatar-img"
              />
              <div v-else class="result-avatar-placeholder">
                {{ user.firstName?.charAt(0) || '' }}{{ user.lastName?.charAt(0) || '' }}
              </div>
            </div>
            <div class="result-info">
              <strong>{{ user.fullName }}</strong>
              <span class="result-email">{{ user.email }}</span>
              <span :class="user.role === 'admin' ? 'admin-tag-small' : 'user-tag-small'">
                {{ user.role === 'admin' ? 'Admin' : 'Usuario' }}
              </span>
            </div>
          </div>
        </div>
        
        <!-- Detalle del usuario seleccionado -->
        <div v-if="selectedUser" class="user-detail">
          <div class="user-header">
            <div class="user-avatar">
              <img 
                v-if="selectedUser.avatar" 
                :src="`http://localhost:3000${selectedUser.avatar}`" 
                class="avatar-img"
              />
              <div v-else class="avatar-placeholder">
                {{ selectedUser.firstName?.charAt(0) || '' }}{{ selectedUser.lastName?.charAt(0) || '' }}
              </div>
            </div>
            <div class="user-info">
              <h4>{{ selectedUser.fullName || selectedUser.email }}</h4>
              <p>{{ selectedUser.email }}</p>
              <span :class="selectedUser.role === 'admin' ? 'admin-badge' : 'user-badge'">
                {{ selectedUser.role === 'admin' ? 'Administrador' : 'Usuario' }}
              </span>
            </div>
          </div>
          
          <div class="actions">
            <button 
              v-if="selectedUser.role !== 'admin'" 
              @click="makeAdmin(selectedUser.email)"
              class="btn-make-admin"
            >
              👑 Hacer Admin
            </button>
            <button 
              v-else-if="selectedUser.email !== currentUserEmail"
              @click="removeAdmin(selectedUser.email)"
              class="btn-remove-admin"
            >
              🔻 Quitar Admin
            </button>
            <button 
              v-if="selectedUser.email !== currentUserEmail"
              @click="confirmDeleteUser(selectedUser)"
              class="btn-delete-user"
            >
              🗑️ Eliminar Usuario
            </button>
          </div>
          
          <div class="user-courses">
            <h4>📚 Cursos Inscritos ({{ selectedUserCourses.length }})</h4>
            <div v-if="isLoadingCourses" class="loading-small">
              Cargando cursos...
            </div>
            <div v-else-if="selectedUserCourses.length === 0" class="empty-courses">
              Este usuario no está inscrito en ningún curso
            </div>
            <div v-else class="courses-list">
              <div v-for="item in selectedUserCourses" :key="item.course._id" class="course-item">
  <div class="course-header">
    <strong>{{ item.course.title }}</strong>
    <span :class="item.status === 'active' ? 'status-active' : 'status-completed'">
      {{ item.status === 'active' ? 'En curso' : 'Completado' }}
    </span>
  </div>
  <div class="course-details">
    <span>📅 Inscrito: {{ formatDate(item.enrolledAt) }}</span>
  </div>

<div class="progress-container">
  <div 
    class="progress-bar" 
    :style="{ width: (item.progress || 0) + '%' }"
  ></div>
</div>
<span class="progress-text">{{ item.progress || 0 }}% completado</span>
</div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Lista de todos los usuarios -->
      <div class="users-section">
        <h3>👥 Todos los Usuarios ({{ usersWithEnrollments.length }})</h3>
        
        <div v-if="isLoadingUsers" class="loading">
          Cargando usuarios...
        </div>
        <div v-else-if="usersWithEnrollments.length === 0" class="empty">
          No hay usuarios registrados
        </div>
        <div v-else class="users-list">
          <div v-for="user in usersWithEnrollments" :key="user.id" class="user-card">
            <div class="user-info">
              <div class="user-avatar-small">
                <img 
                  v-if="user.avatar" 
                  :src="`http://localhost:3000${user.avatar}`" 
                  class="avatar-small-img"
                />
                <div v-else class="avatar-small-placeholder">
                  {{ user.firstName?.charAt(0) || '' }}{{ user.lastName?.charAt(0) || '' }}
                </div>
              </div>
              <div>
                <strong>{{ user.fullName }}</strong>
                <span class="user-email">{{ user.email }}</span>
                <div class="user-stats-small">
                  <span class="course-count">{{ user.totalCourses || 0 }} cursos</span>
                  <span class="lesson-count">📚 {{ user.completedLessons || 0 }} lecciones</span>
                </div>
              </div>
            </div>
            <div class="user-stats">
              <span :class="user.role === 'admin' ? 'admin-tag' : 'user-tag'">
                {{ user.role === 'admin' ? 'Admin' : 'Usuario' }}
              </span>
              <button 
                v-if="user.email !== currentUserEmail"
                @click="confirmDeleteUser(user)"
                class="delete-user-btn-small"
              >
                🗑️
              </button>
              <button 
                v-if="user.role !== 'admin' && user.email !== currentUserEmail"
                @click="makeAdmin(user.email)"
                class="make-admin-btn-small"
              >
                👑
              </button>
              <button 
                v-if="user.role === 'admin' && user.email !== currentUserEmail"
                @click="removeAdmin(user.email)"
                class="remove-admin-btn-small"
              >
                🔻
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <button @click="logout" class="logout-btn">Cerrar Sesión</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { storeToRefs } from 'pinia';
import api from '../utils/axios';

const router = useRouter();
const authStore = useAuthStore();
const { user: currentUser } = storeToRefs(authStore);

const stats = ref({});
const usersWithEnrollments = ref([]);
const isLoadingUsers = ref(false);
const searchTerm = ref('');
const selectedUser = ref(null);
const selectedUserCourses = ref([]);
const isLoadingCourses = ref(false);

const currentUserEmail = computed(() => currentUser.value?.email || '');


const filteredUsersList = computed(() => {
  if (!searchTerm.value.trim()) return [];
  const term = searchTerm.value.toLowerCase();
  return usersWithEnrollments.value.filter(user => 
    user.fullName?.toLowerCase().includes(term) ||
    user.email?.toLowerCase().includes(term) ||
    user.firstName?.toLowerCase().includes(term) ||
    user.lastName?.toLowerCase().includes(term)
  );
});

const formatDate = (date) => {
  if (!date) return 'No disponible';
  return new Date(date).toLocaleDateString('es-ES');
};

const loadStats = async () => {
  try {
    const response = await api.get('/courses/admin/stats');
    stats.value = response.data.stats || {};
  } catch (error) {
    console.error('Error:', error);
  }
};

const loadUsersWithEnrollments = async () => {
  isLoadingUsers.value = true;
  try {
    const response = await api.get('/courses/admin/users-with-enrollments');
    usersWithEnrollments.value = response.data.users || [];
  } catch (error) {
    console.error('Error:', error);
  } finally {
    isLoadingUsers.value = false;
  }
};

const filterUsers = () => {
  
};

const selectUser = async (user) => {
  selectedUser.value = user;
  isLoadingCourses.value = true;
  try {
    const userId = user.id || user._id;
    const response = await api.get(`/courses/admin/user/${userId}/courses`);
    selectedUserCourses.value = response.data.courses || [];
  } catch (error) {
    console.error('Error:', error);
    selectedUserCourses.value = [];
  } finally {
    isLoadingCourses.value = false;
  }
};

const clearSearch = () => {
  searchTerm.value = '';
  selectedUser.value = null;
  selectedUserCourses.value = [];
};

const makeAdmin = async (email) => {
  try {
    await api.post('/auth/make-admin', { email });
    // Recargar datos sin refrescar la página
    await loadUsersWithEnrollments();
    if (selectedUser.value && selectedUser.value.email === email) {
      await selectUser(selectedUser.value);
    }
    alert(`✅ Usuario ${email} ahora es administrador`);
  } catch (error) {
    alert(error.response?.data?.msg || 'Error');
  }
};

const removeAdmin = async (email) => {
  try {
    await api.post('/auth/remove-admin', { email });
    // Recargar datos sin refrescar la página
    await loadUsersWithEnrollments();
    if (selectedUser.value && selectedUser.value.email === email) {
      await selectUser(selectedUser.value);
    }
    alert(`✅ Usuario ${email} ya no es administrador`);
  } catch (error) {
    alert(error.response?.data?.msg || 'Error');
  }
};

const confirmDeleteUser = (user) => {
  if (confirm(`¿Eliminar al usuario "${user.fullName || user.email}"?`)) {
    deleteUser(user.id);
  }
};

const deleteUser = async (userId) => {
  try {
    await api.delete(`/auth/admin/user/${userId}`);
    alert('✅ Usuario eliminado');
    await loadUsersWithEnrollments();
    if (selectedUser.value && selectedUser.value.id === userId) {
      clearSearch();
    }
  } catch (error) {
    alert(error.response?.data?.msg || 'Error');
  }
};

const logout = () => {
  authStore.logout();
  router.push('/login');
};

onMounted(() => {
  loadStats();
  loadUsersWithEnrollments();
});
</script>

<style scoped>
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
  min-height: 100vh;
  background: #f0f2f5;
}
.card {
  background: white;
  border-radius: 16px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  padding: 2rem;
}
h2 {
  text-align: center;
  margin-bottom: 2rem;
  color: #2e7d32;
}
h3 {
  margin-bottom: 1rem;
  color: #2c3e50;
  border-bottom: 2px solid #e8f5e9;
  padding-bottom: 0.5rem;
}
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
}
.stat-card {
  background: linear-gradient(135deg, #e8f5e9, #c8e6c9);
  padding: 1rem;
  border-radius: 12px;
  text-align: center;
}
.stat-value {
  font-size: 2rem;
  font-weight: bold;
  color: #2e7d32;
}
.stat-label {
  font-size: 0.8rem;
  color: #666;
  margin-top: 0.25rem;
}
.search-section {
  margin-bottom: 2rem;
  padding-bottom: 2rem;
  border-bottom: 1px solid #e0e0e0;
}
.search-box {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
}
.search-box input {
  flex: 1;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 1rem;
}
.btn-clear {
  background: #6c757d;
  color: white;
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}
.search-results {
  background: white;
  border: 1px solid #ddd;
  border-radius: 8px;
  max-height: 300px;
  overflow-y: auto;
  margin-bottom: 1rem;
}
.search-results-header {
  padding: 0.75rem;
  background: #f8f9fa;
  border-bottom: 1px solid #ddd;
  font-weight: bold;
}
.search-result-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem;
  cursor: pointer;
  border-bottom: 1px solid #eee;
  transition: background 0.2s;
}
.status-completed {
  background: #e8f5e9;
  color: #2e7d32;
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
  font-size: 0.7rem;
  font-weight: 500;
}
.search-result-item:hover {
  background: #e8f5e9;
}
.result-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  overflow: hidden;
}
.result-avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.result-avatar-placeholder {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #2e7d32, #1a472a);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  color: white;
}
.result-info {
  flex: 1;
}
.result-info strong {
  display: block;
}
.result-email {
  font-size: 0.75rem;
  color: #666;
}
.admin-tag-small, .user-tag-small {
  display: inline-block;
  padding: 0.125rem 0.375rem;
  border-radius: 4px;
  font-size: 0.6rem;
  margin-left: 0.5rem;
}
.admin-tag-small {
  background: #ffebee;
  color: #c62828;
}
.user-tag-small {
  background: #e8f5e9;
  color: #2e7d32;
}
.user-detail {
  background: #f8f9fa;
  padding: 1rem;
  border-radius: 12px;
  margin-top: 1rem;
}
.user-header {
  display: flex;
  gap: 1rem;
  align-items: center;
  margin-bottom: 1rem;
}
.user-avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  overflow: hidden;
  background: linear-gradient(135deg, #2e7d32, #1a472a);
  display: flex;
  align-items: center;
  justify-content: center;
}
.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.avatar-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  font-weight: bold;
  color: white;
}
.actions {
  display: flex;
  gap: 0.5rem;
  margin: 1rem 0;
  flex-wrap: wrap;
}
.btn-make-admin {
  background: #3498db;
  color: white;
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}
.btn-remove-admin {
  background: #e67e22;
  color: white;
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}
.btn-delete-user {
  background: #e74c3c;
  color: white;
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}
.user-courses {
  margin-top: 1rem;
}
.course-item {
  background: white;
  padding: 0.75rem;
  border-radius: 8px;
  margin-bottom: 0.5rem;
  border-left: 3px solid #2e7d32;
}
.course-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
}
.status-active {
  background: #e8f5e9;
  color: #2e7d32;
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
  font-size: 0.7rem;
}
.users-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.user-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  background: #f8f9fa;
  border-radius: 8px;
}
.user-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.user-avatar-small {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  overflow: hidden;
  background: linear-gradient(135deg, #2e7d32, #1a472a);
  display: flex;
  align-items: center;
  justify-content: center;
}
.avatar-small-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.avatar-small-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  color: white;
}
.user-email {
  display: block;
  font-size: 0.7rem;
  color: #666;
}
.user-stats-small {
  display: flex;
  gap: 0.5rem;
  margin-top: 0.25rem;
}
.course-count {
  background: #e8f5e9;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.7rem;
}
.lesson-count {
  background: #e3f2fd;
  color: #1565c0;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.7rem;
}
.user-stats {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.admin-tag, .user-tag {
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.7rem;
}
.admin-tag {
  background: #ffebee;
  color: #c62828;
}
.user-tag {
  background: #e8f5e9;
  color: #2e7d32;
}
.delete-user-btn-small {
  background: #e74c3c;
  color: white;
  border: none;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.7rem;
}
.make-admin-btn-small {
  background: #3498db;
  color: white;
  border: none;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.7rem;
}
.remove-admin-btn-small {
  background: #e67e22;
  color: white;
  border: none;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.7rem;
}
.logout-btn {
  width: 100%;
  padding: 0.75rem;
  background: #c0392b;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  margin-top: 2rem;
}
.loading, .empty {
  text-align: center;
  padding: 2rem;
  color: #666;
}
.loading-small {
  text-align: center;
  padding: 1rem;
  color: #666;
}
.empty-courses {
  text-align: center;
  padding: 1rem;
  color: #666;
  font-style: italic;
}
.admin-badge, .user-badge {
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.7rem;
}
.admin-badge {
  background: #ffebee;
  color: #c62828;
}
.user-badge {
  background: #e8f5e9;
  color: #2e7d32;
}

.progress-container {
  width: 100%;
  height: 8px;
  background: #e0e0e0;
  border-radius: 10px;
  margin-top: 8px;
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  background: linear-gradient(90deg, #2e7d32, #66bb6a);
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 0.7rem;
  color: #555;
  margin-top: 2px;
  display: block;
}
</style>