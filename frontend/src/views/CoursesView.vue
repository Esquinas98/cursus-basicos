<!-- frontend/src/views/CoursesView.vue -->
<template>
  <div class="container">
    <div class="header">
      <h1>📚 Cursos Disponibles</h1>
      <button v-if="isAdmin" @click="showCreateModal = true" class="btn-create">
        + Crear Curso
      </button>
    </div>

    <div v-if="isLoading" class="loading">Cargando cursos...</div>
    
    <div v-else-if="courses.length === 0" class="empty">
      <p>No hay cursos disponibles</p>
      <p v-if="isAdmin">Haz clic en "Crear Curso" para agregar el primero</p>
    </div>
    
    <div v-else class="courses-grid">
      <div 
        v-for="course in courses" 
        :key="course._id" 
        class="course-card"
        @click="goToCourse(course._id)"
      >
        <img :src="course.image || 'https://via.placeholder.com/300x200?text=Curso'" :alt="course.title" class="course-image">
        <div class="course-info">
          <h3>{{ course.title }}</h3>
          <p>{{ course.description.substring(0, 100) }}...</p>
          <div class="course-footer">
            <button class="btn-view" @click.stop="goToCourse(course._id)">
              📖 Ver curso
            </button>
            <div v-if="isAdmin" class="admin-actions" @click.stop>
              <button @click="openEditModal(course)" class="btn-edit">✏️ Editar</button>
              <button @click="confirmDelete(course)" class="btn-delete">🗑️ Eliminar</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal para crear curso -->
    <div v-if="showCreateModal" class="modal" @click.self="showCreateModal = false">
      <div class="modal-content">
        <h2>Crear Nuevo Curso</h2>
        <form @submit.prevent="createCourse">
          <div class="form-group">
            <label>Título</label>
            <input type="text" v-model="newCourse.title" required>
          </div>
          <div class="form-group">
            <label>Descripción</label>
            <textarea v-model="newCourse.description" required rows="3"></textarea>
          </div>
          <div class="form-group">
            <label>Imagen (URL)</label>
            <input type="url" v-model="newCourse.image" placeholder="https://...">
          </div>
          <div class="modal-buttons">
            <button type="button" @click="showCreateModal = false" class="btn-cancel">Cancelar</button>
            <button type="submit" class="btn-save">Crear Curso</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal para editar curso -->
    <div v-if="showEditModal" class="modal" @click.self="showEditModal = false">
      <div class="modal-content">
        <h2>Editar Curso</h2>
        <form @submit.prevent="updateCourse">
          <div class="form-group">
            <label>Título</label>
            <input type="text" v-model="editCourse.title" required>
          </div>
          <div class="form-group">
            <label>Descripción</label>
            <textarea v-model="editCourse.description" required rows="3"></textarea>
          </div>
          <div class="form-group">
            <label>Imagen (URL)</label>
            <input type="url" v-model="editCourse.image" placeholder="https://...">
          </div>
          <div class="form-group">
            <label>Estado</label>
            <select v-model="editCourse.isActive">
              <option :value="true">Activo</option>
              <option :value="false">Inactivo</option>
            </select>
          </div>
          <div class="modal-buttons">
            <button type="button" @click="showEditModal = false" class="btn-cancel">Cancelar</button>
            <button type="submit" class="btn-save">Guardar Cambios</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { storeToRefs } from 'pinia';
import api from '../utils/axios';

const router = useRouter();
const authStore = useAuthStore();
const { isAdmin } = storeToRefs(authStore);

const courses = ref([]);
const isLoading = ref(false);
const showCreateModal = ref(false);
const showEditModal = ref(false);
const newCourse = ref({ title: '', description: '', image: '' });
const editCourse = ref({ id: '', title: '', description: '', image: '', isActive: true });

const loadCourses = async () => {
  isLoading.value = true;
  try {
    const response = await api.get('/courses');
    courses.value = response.data.courses;
  } catch (error) {
    console.error('Error:', error);
  } finally {
    isLoading.value = false;
  }
};

const goToCourse = (courseId) => {
  router.push(`/courses/${courseId}`);
};

const createCourse = async () => {
  try {
    await api.post('/courses', newCourse.value);
    showCreateModal.value = false;
    newCourse.value = { title: '', description: '', image: '' };
    await loadCourses();
    alert('✅ Curso creado exitosamente');
  } catch (error) {
    console.error('Error:', error);
    alert(error.response?.data?.msg || 'Error al crear curso');
  }
};

const openEditModal = (course) => {
  editCourse.value = {
    id: course._id,
    title: course.title,
    description: course.description,
    image: course.image || '',
    isActive: course.isActive !== undefined ? course.isActive : true
  };
  showEditModal.value = true;
};

const updateCourse = async () => {
  try {
    await api.put(`/courses/${editCourse.value.id}`, {
      title: editCourse.value.title,
      description: editCourse.value.description,
      image: editCourse.value.image,
      isActive: editCourse.value.isActive
    });
    showEditModal.value = false;
    await loadCourses();
    alert('✅ Curso actualizado exitosamente');
  } catch (error) {
    console.error('Error:', error);
    alert(error.response?.data?.msg || 'Error al actualizar curso');
  }
};

const confirmDelete = (course) => {
  if (confirm(`¿Estás seguro de eliminar el curso "${course.title}"?\n\n⚠️ Se eliminarán todas las lecciones, progresos e inscripciones asociadas.`)) {
    deleteCourse(course._id);
  }
};

const deleteCourse = async (courseId) => {
  try {
    await api.delete(`/courses/${courseId}`);
    await loadCourses();
    alert('✅ Curso eliminado exitosamente');
  } catch (error) {
    console.error('Error:', error);
    alert(error.response?.data?.msg || 'Error al eliminar curso');
  }
};

onMounted(() => {
  loadCourses();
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
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}
h1 {
  color: #2e7d32;
}
.btn-create {
  background: #2e7d32;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
}
.btn-create:hover {
  background: #1b5e20;
}
.courses-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 1.5rem;
}
.course-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  transition: transform 0.2s, box-shadow 0.2s;
  cursor: pointer;
}
.course-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 16px rgba(0,0,0,0.15);
}
.course-image {
  width: 100%;
  height: 160px;
  object-fit: cover;
}
.course-info {
  padding: 1rem;
}
.course-info h3 {
  margin-bottom: 0.5rem;
  color: #2c3e50;
}
.course-info p {
  color: #666;
  font-size: 0.9rem;
  margin-bottom: 1rem;
  line-height: 1.4;
}
.course-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.btn-view {
  background: #2e7d32;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9rem;
}
.btn-view:hover {
  background: #1b5e20;
}
.admin-actions {
  display: flex;
  gap: 0.5rem;
}
.btn-edit {
  background: #3498db;
  color: white;
  border: none;
  padding: 0.5rem 0.75rem;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.8rem;
}
.btn-edit:hover {
  background: #2980b9;
}
.btn-delete {
  background: #e74c3c;
  color: white;
  border: none;
  padding: 0.5rem 0.75rem;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.8rem;
}
.btn-delete:hover {
  background: #c0392b;
}
.loading, .empty {
  text-align: center;
  padding: 3rem;
  color: #666;
}
.modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0,0,0,0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}
.modal-content {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  width: 90%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
}
.modal-content h2 {
  margin-bottom: 1rem;
  color: #2e7d32;
}
.form-group {
  margin-bottom: 1rem;
}
.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: bold;
  color: #2c3e50;
}
.form-group input,
.form-group textarea,
.form-group select {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 1rem;
}
.modal-buttons {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 1.5rem;
}
.btn-cancel {
  background: #6c757d;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
}
.btn-save {
  background: #2e7d32;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
}
</style>