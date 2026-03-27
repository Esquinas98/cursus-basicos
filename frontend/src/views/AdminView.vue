<!-- frontend/src/views/AdminView.vue -->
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
        
        <!-- Cursos más populares -->
        <div v-if="topCourses.length > 0" class="top-courses">
          <h4>🏆 Cursos Más Populares</h4>
          <div class="top-list">
            <div v-for="(course, index) in topCourses" :key="index" class="top-item">
              <span class="rank">{{ index + 1 }}</span>
              <span class="course-name">{{ course.title }}</span>
              <span class="enroll-count">{{ course.enrollments }} inscripciones</span>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Buscador de usuarios -->
      <div class="search-section">
        <h3>🔍 Buscar Usuario</h3>
        <div class="search-box">
          <input 
            type="text" 
            v-model="searchTerm" 
            placeholder="Buscar por nombre, apellido o email..."
            @keyup.enter="searchUser"
          />
          <button @click="searchUser" :disabled="isSearching">
            {{ isSearching ? 'Buscando...' : 'Buscar' }}
          </button>
          <button @click="clearSearch" class="btn-clear">Limpiar</button>
        </div>
        
        <!-- Resultado de búsqueda -->
        <div v-if="searchedUser" class="user-detail">
          <div class="user-header">
            <div class="user-avatar">
              {{ searchedUser.firstName?.charAt(0) || '' }}{{ searchedUser.lastName?.charAt(0) || '' }}
            </div>
            <div class="user-info">
              <h4>{{ searchedUser.fullName || searchedUser.email }}</h4>
              <p>{{ searchedUser.email }}</p>
              <span :class="searchedUser.role === 'admin' ? 'admin-badge' : 'user-badge'">
                {{ searchedUser.role === 'admin' ? 'Administrador' : 'Usuario' }}
              </span>
            </div>
          </div>
          
          <div class="actions">
            <button 
              v-if="searchedUser.role !== 'admin'" 
              @click="makeAdmin(searchedUser.email)"
              class="btn-make-admin"
            >
              👑 Hacer Admin
            </button>
            <button 
              v-else-if="searchedUser.email !== currentUserEmail"
              @click="removeAdmin(searchedUser.email)"
              class="btn-remove-admin"
            >
              🔻 Quitar Admin
            </button>
            <!-- Botón eliminar usuario -->
            <button 
              v-if="searchedUser.email !== currentUserEmail"
              @click="confirmDeleteUser(searchedUser)"
              class="btn-delete-user"
            >
              🗑️ Eliminar Usuario
            </button>
          </div>
          
          <!-- Cursos del usuario -->
          <div class="user-courses">
            <h4>📚 Cursos Inscritos ({{ userCourses.length }})</h4>
            <div v-if="isLoadingCourses" class="loading-small">
              Cargando cursos...
            </div>
            <div v-else-if="userCourses.length === 0" class="empty-courses">
              Este usuario no está inscrito en ningún curso
            </div>
            <div v-else class="courses-list">
              <div v-for="item in userCourses" :key="item.course._id" class="course-item">
                <div class="course-header">
                  <strong>{{ item.course.title }}</strong>
                  <span :class="item.status === 'active' ? 'status-active' : 'status-completed'">
                    {{ item.status === 'active' ? 'En curso' : 'Completado' }}
                  </span>
                </div>
                <div class="course-details">
                  <span>📅 Inscrito: {{ formatDate(item.enrolledAt) }}</span>
                  <div class="progress-bar-small">
                    <div class="progress-fill-small" :style="{ width: item.progress + '%' }"></div>
                    <span>{{ Math.round(item.progress) }}% completado</span>
                  </div>
                  <span>📖 {{ item.completedLessons }}/{{ item.totalLessons }} lecciones</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div v-if="searchTerm && !searchedUser && !isSearching" class="no-results">
          No se encontraron usuarios con "{{ searchTerm }}"
        </div>
      </div>
      
      <!-- Lista de todos los usuarios con sus cursos -->
      <div class="users-section">
        <h3>👥 Todos los Usuarios ({{ usersWithEnrollments.length }})</h3>
        
        <div v-if="isLoadingUsers" class="loading">
          Cargando usuarios...
        </div>
        
        <div v-else-if="usersWithEnrollments.length === 0" class="empty">
          No hay usuarios registrados
        </div>
        
        <div v-else class="users-accordion">
          <div v-for="user in usersWithEnrollments" :key="user.id" class="user-accordion-item">
            <div class="user-accordion-header" @click="toggleUser(user.id)">
              <div class="user-info-compact">
                <div class="user-avatar-small">
                  {{ user.firstName?.charAt(0) || '' }}{{ user.lastName?.charAt(0) || '' }}
                </div>
                <div>
                  <strong>{{ user.fullName }}</strong>
                  <span class="user-email">{{ user.email }}</span>
                </div>
              </div>
              <div class="user-stats">
                <span class="course-count">{{ user.totalCourses }} cursos</span>
                <span :class="user.role === 'admin' ? 'admin-tag' : 'user-tag'">
                  {{ user.role === 'admin' ? 'Admin' : 'Usuario' }}
                </span>
                <!-- Botón eliminar pequeño -->
                <button 
                  v-if="user.email !== currentUserEmail"
                  @click.stop="confirmDeleteUser(user)"
                  class="delete-user-btn-small"
                  title="Eliminar usuario"
                >
                  🗑️
                </button>
                <span class="expand-icon">{{ expandedUser === user.id ? '▼' : '▶' }}</span>
              </div>
            </div>
            <div v-if="expandedUser === user.id" class="user-accordion-content">
              <div v-if="user.courses.length === 0" class="no-courses">
                No está inscrito en ningún curso
              </div>
              <div v-else class="user-courses-list">
                <div v-for="course in user.courses" :key="course.id" class="user-course-item">
                  <div class="course-title">{{ course.title }}</div>
                  <div class="course-meta">
                    <span>📅 {{ formatDate(course.enrolledAt) }}</span>
                    <span :class="course.status === 'active' ? 'active-status' : 'completed-status'">
                      {{ course.status === 'active' ? 'En curso' : 'Completado' }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <button @click="logout" class="logout-btn">
        Cerrar Sesión
      </button>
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

// Estados
const stats = ref({});
const topCourses = ref([]);
const usersWithEnrollments = ref([]);
const isLoadingUsers = ref(false);
const searchTerm = ref('');
const searchedUser = ref(null);
const isSearching = ref(false);
const userCourses = ref([]);
const isLoadingCourses = ref(false);
const expandedUser = ref(null);

const currentUserEmail = computed(() => currentUser.value?.email || '');

const formatDate = (date) => {
  if (!date) return 'No disponible';
  return new Date(date).toLocaleDateString('es-ES');
};

// Obtener ID del usuario (funciona tanto con _id como con id)
const getUserId = (user) => {
  return user._id || user.id;
};

// Cargar estadísticas
const loadStats = async () => {
  try {
    const response = await api.get('/courses/admin/stats');
    stats.value = response.data.stats;
    topCourses.value = response.data.topCourses;
  } catch (error) {
    console.error('Error cargando estadísticas:', error);
  }
};

// Cargar todos los usuarios con inscripciones
const loadUsersWithEnrollments = async () => {
  isLoadingUsers.value = true;
  try {
    const response = await api.get('/courses/admin/users-with-enrollments');
    usersWithEnrollments.value = response.data.users;
  } catch (error) {
    console.error('Error:', error);
  } finally {
    isLoadingUsers.value = false;
  }
};

// Buscar usuario (por nombre, apellido o email)
const searchUser = async () => {
  if (!searchTerm.value.trim()) {
    alert('Ingresa un nombre, apellido o email para buscar');
    return;
  }
  
  isSearching.value = true;
  searchedUser.value = null;
  userCourses.value = [];
  
  try {
    // Buscar por email exacto primero
    let response = await api.get(`/auth/admin/user/${encodeURIComponent(searchTerm.value)}`);
    searchedUser.value = response.data.user;
    const userId = getUserId(searchedUser.value);
    await loadUserCourses(userId);
  } catch (error) {
    // Si no se encuentra por email, buscar en la lista local por nombre/apellido
    const foundUser = usersWithEnrollments.value.find(u => 
      u.firstName?.toLowerCase().includes(searchTerm.value.toLowerCase()) ||
      u.lastName?.toLowerCase().includes(searchTerm.value.toLowerCase()) ||
      u.fullName?.toLowerCase().includes(searchTerm.value.toLowerCase())
    );
    
    if (foundUser) {
      searchedUser.value = foundUser;
      await loadUserCourses(foundUser.id);
    } else {
      searchedUser.value = null;
      alert('Usuario no encontrado');
    }
  } finally {
    isSearching.value = false;
  }
};

// Limpiar búsqueda
const clearSearch = () => {
  searchTerm.value = '';
  searchedUser.value = null;
  userCourses.value = [];
};

// Cargar cursos de un usuario
const loadUserCourses = async (userId) => {
  isLoadingCourses.value = true;
  try {
    const response = await api.get(`/courses/admin/user/${userId}/courses`);
    userCourses.value = response.data.courses;
  } catch (error) {
    console.error('Error:', error);
    userCourses.value = [];
  } finally {
    isLoadingCourses.value = false;
  }
};

// Alternar expansión de usuario
const toggleUser = (userId) => {
  expandedUser.value = expandedUser.value === userId ? null : userId;
};

// Hacer admin
const makeAdmin = async (email) => {
  try {
    await api.post('/auth/make-admin', { email });
    await loadStats();
    await loadUsersWithEnrollments();
    if (searchedUser.value && searchedUser.value.email === email) {
      await searchUser();
    }
    alert(`✅ Usuario ${email} ahora es administrador`);
  } catch (error) {
    console.error('Error:', error);
    alert(error.response?.data?.msg || 'Error');
  }
};

// Quitar admin
const removeAdmin = async (email) => {
  try {
    await api.post('/auth/remove-admin', { email });
    await loadStats();
    await loadUsersWithEnrollments();
    if (searchedUser.value && searchedUser.value.email === email) {
      await searchUser();
    }
    alert(`✅ Usuario ${email} ya no es administrador`);
  } catch (error) {
    console.error('Error:', error);
    alert(error.response?.data?.msg || 'Error');
  }
};

// Confirmar y eliminar usuario
const confirmDeleteUser = (user) => {
  const userName = user.fullName || user.email;
  if (confirm(`¿Estás seguro de eliminar al usuario "${userName}"?\n\n⚠️ Se eliminarán todas sus inscripciones y progreso.`)) {
    const userId = getUserId(user);
    deleteUser(userId);
  }
};

const deleteUser = async (userId) => {
  try {
    await api.delete(`/auth/admin/user/${userId}`);
    alert('✅ Usuario eliminado exitosamente');
    
    // Recargar datos
    await loadStats();
    await loadUsersWithEnrollments();
    
    // Limpiar búsqueda si el usuario eliminado era el buscado
    if (searchedUser.value) {
      const searchedId = getUserId(searchedUser.value);
      if (searchedId === userId) {
        clearSearch();
      }
    }
  } catch (error) {
    console.error('Error:', error);
    alert(error.response?.data?.msg || 'Error al eliminar usuario');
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
/* Mantén los mismos estilos que tenías antes */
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
h4 {
  margin: 1rem 0 0.5rem;
  color: #2c3e50;
}

/* Estadísticas */
.stats-section {
  margin-bottom: 2rem;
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
.stat-detail {
  font-size: 0.7rem;
  color: #888;
  margin-top: 0.25rem;
}
.top-courses {
  background: #f8f9fa;
  padding: 1rem;
  border-radius: 12px;
}
.top-list {
  margin-top: 0.5rem;
}
.top-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.5rem;
  border-bottom: 1px solid #e0e0e0;
}
.rank {
  width: 30px;
  height: 30px;
  background: #2e7d32;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
}
.course-name {
  flex: 1;
}
.enroll-count {
  font-size: 0.8rem;
  color: #666;
}

/* Buscador */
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
.search-box button {
  padding: 0.75rem 1.5rem;
  background: #2e7d32;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}
.btn-clear {
  background: #6c757d;
}
.btn-clear:hover {
  background: #5a6268;
}
.no-results {
  text-align: center;
  padding: 1rem;
  color: #666;
  font-style: italic;
}

/* Usuario detalle */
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
  background: linear-gradient(135deg, #2e7d32, #1a472a);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  font-weight: bold;
  color: white;
}
.user-info h4 {
  margin: 0 0 0.25rem;
}
.user-info p {
  margin: 0;
  font-size: 0.8rem;
  color: #666;
}
.actions {
  margin: 1rem 0;
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}
.btn-make-admin {
  background: #3498db;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
}
.btn-remove-admin {
  background: #e67e22;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
}
.btn-delete-user {
  background: #e74c3c;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
}
.btn-delete-user:hover {
  background: #c0392b;
}

/* Cursos del usuario */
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
  align-items: center;
  margin-bottom: 0.5rem;
}
.course-details {
  font-size: 0.8rem;
  color: #666;
}
.progress-bar-small {
  background: #e0e0e0;
  border-radius: 10px;
  height: 6px;
  width: 100%;
  margin: 0.5rem 0;
  position: relative;
}
.progress-fill-small {
  background: #2e7d32;
  border-radius: 10px;
  height: 100%;
  transition: width 0.3s;
}
.status-active {
  background: #e8f5e9;
  color: #2e7d32;
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
  font-size: 0.7rem;
}
.status-completed {
  background: #e3f2fd;
  color: #1565c0;
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
  font-size: 0.7rem;
}

/* Acordeón de usuarios */
.users-accordion {
  margin-top: 1rem;
}
.user-accordion-item {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  margin-bottom: 0.5rem;
  overflow: hidden;
}
.user-accordion-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: #f8f9fa;
  cursor: pointer;
  transition: background 0.2s;
}
.user-accordion-header:hover {
  background: #e8f5e9;
}
.user-info-compact {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.user-avatar-small {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #2e7d32, #1a472a);
  border-radius: 50%;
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
.user-stats {
  display: flex;
  align-items: center;
  gap: 1rem;
}
.course-count {
  background: #e8f5e9;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.8rem;
}
.admin-tag {
  background: #ffebee;
  color: #c62828;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.7rem;
}
.user-tag {
  background: #e8f5e9;
  color: #2e7d32;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.7rem;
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
.delete-user-btn-small:hover {
  background: #c0392b;
}
.expand-icon {
  color: #666;
}
.user-accordion-content {
  padding: 1rem;
  border-top: 1px solid #e0e0e0;
}
.user-courses-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.user-course-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem;
  background: #f8f9fa;
  border-radius: 6px;
}
.course-title {
  font-weight: 500;
}
.course-meta {
  display: flex;
  gap: 1rem;
  font-size: 0.7rem;
  color: #666;
}
.active-status {
  color: #2e7d32;
}
.completed-status {
  color: #1565c0;
}
.no-courses {
  text-align: center;
  padding: 1rem;
  color: #666;
  font-style: italic;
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
</style>