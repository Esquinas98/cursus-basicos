<!-- frontend/src/views/CourseView.vue -->
<template>
  <div class="container">
    <div v-if="isLoading" class="loading">Cargando curso...</div>
    
    <div v-else-if="course" class="course-detail">
      <button @click="goBack" class="btn-back">← Volver a cursos</button>
      
      <div class="course-header">
        <img :src="course.image || 'https://via.placeholder.com/1200x300?text=Curso'" :alt="course.title" class="course-banner">
        <div class="course-info">
          <h1>{{ course.title }}</h1>
          <p>{{ course.description }}</p>
          
         
          <div class="enrollment-section">
            <button 
              v-if="!isEnrolled" 
              @click="enrollCourse" 
              class="btn-enroll"
              :disabled="isEnrolling"
            >
              {{ isEnrolling ? 'Inscribiendo...' : '📚 Inscribirme en este curso' }}
            </button>
            <div v-else class="enrolled-badge">
              ✅ Ya estás inscrito en este curso
            </div>
          </div>

          <div class="progress-section" v-if="isEnrolled && totalLessons > 0">
            <div class="progress-bar">
              <div class="progress-fill" :style="{ width: progressPercentage + '%' }"></div>
            </div>
            <span class="progress-text">{{ completedLessons }} / {{ totalLessons }} lecciones completadas</span>
          </div>
        </div>
      </div>

      <div class="lessons-section" v-if="isEnrolled">
        <h2>📖 Lecciones</h2>
        <div v-if="lessons.length === 0" class="empty-lessons">
          No hay lecciones disponibles para este curso
        </div>
        <div v-else class="lessons-list">
          <div v-for="lesson in lessons" :key="lesson._id" class="lesson-card" :class="{ completed: lesson.completed }">
            <div class="lesson-info" @click="goToLesson(lesson._id)">
              <span class="lesson-order">{{ lesson.order }}</span>
              <div class="lesson-details">
                <h3>{{ lesson.title }}</h3>
                <p>{{ lesson.content.substring(0, 100) }}...</p>
                <div class="lesson-meta">
                  <span class="lesson-duration">⏱️ Duración: {{ lesson.duration }} minutos</span>
                </div>
              </div>
            </div>
            <div class="lesson-actions">
              <button 
                v-if="!lesson.completed && !isAdmin" 
                @click.stop="completeLesson(lesson._id)" 
                class="btn-complete"
                :disabled="isCompleting === lesson._id"
              >
                {{ isCompleting === lesson._id ? 'Guardando...' : '✓ Marcar completada' }}
              </button>
              <span v-else-if="lesson.completed && !isAdmin" class="completed-badge">✅ Completada</span>
              
          
              <div v-if="isAdmin" class="admin-lesson-actions">
                <button @click.stop="openEditLessonModal(lesson)" class="btn-edit-lesson" title="Editar lección">
                  ✏️
                </button>
                <button @click.stop="confirmDeleteLesson(lesson)" class="btn-delete-lesson" title="Eliminar lección">
                  🗑️
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-else-if="!isEnrolled && !isLoading" class="enrollment-message">
        <p>📌 Inscríbete para ver las lecciones de este curso</p>
      </div>

    
      <div v-if="isAdmin" class="add-lesson">
        <h3>➕ Agregar Nueva Lección</h3>
        <form @submit.prevent="addLesson">
          <div class="form-group">
            <label>Título de la lección</label>
            <input type="text" v-model="newLesson.title" placeholder="Ej: Introducción a JavaScript" required>
          </div>
          <div class="form-group">
            <label>Contenido / Descripción</label>
            <textarea v-model="newLesson.content" placeholder="Describe el contenido de la lección..." required rows="3"></textarea>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Número de orden</label>
              <input type="number" v-model="newLesson.order" placeholder="1, 2, 3..." class="small-input">
              <small>Define el orden de la lección en el curso</small>
            </div>
            <div class="form-group">
              <label>Duración (minutos)</label>
              <input type="number" v-model="newLesson.duration" placeholder="Ej: 15" class="small-input">
              <small>Tiempo estimado de la lección</small>
            </div>
          </div>
          <div class="form-group">
            <label>URL del video (opcional)</label>
            <input type="url" v-model="newLesson.videoUrl" placeholder="https://youtube.com/...">
          </div>
          <button type="submit" class="btn-add">Crear Lección</button>
        </form>
      </div>

  
      <div v-if="showEditLessonModal" class="modal" @click.self="showEditLessonModal = false">
        <div class="modal-content">
          <h2>✏️ Editar Lección</h2>
          <form @submit.prevent="updateLesson">
            <div class="form-group">
              <label>Título</label>
              <input type="text" v-model="editLesson.title" required>
            </div>
            <div class="form-group">
              <label>Contenido</label>
              <textarea v-model="editLesson.content" required rows="3"></textarea>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Orden</label>
                <input type="number" v-model="editLesson.order" required>
              </div>
              <div class="form-group">
                <label>Duración (minutos)</label>
                <input type="number" v-model="editLesson.duration">
              </div>
            </div>
            <div class="form-group">
              <label>URL del video</label>
              <input type="url" v-model="editLesson.videoUrl">
            </div>
            <div class="modal-buttons">
              <button type="button" @click="showEditLessonModal = false" class="btn-cancel">Cancelar</button>
              <button type="submit" class="btn-save">Guardar Cambios</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { storeToRefs } from 'pinia';
import api from '../utils/axios';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const { isAdmin } = storeToRefs(authStore);

const courseId = route.params.id;
const course = ref(null);
const lessons = ref([]);
const totalLessons = ref(0);
const completedLessons = ref(0);
const isLoading = ref(false);
const isEnrolled = ref(false);
const isEnrolling = ref(false);
const isCompleting = ref(null);
const newLesson = ref({ title: '', content: '', videoUrl: '', order: 0, duration: 0 });
const showEditLessonModal = ref(false);
const editLesson = ref({ id: '', title: '', content: '', videoUrl: '', order: 0, duration: 0 });

const progressPercentage = computed(() => {
  if (totalLessons.value === 0) return 0;
  return (completedLessons.value / totalLessons.value) * 100;
});

const goToLesson = (lessonId) => {
  router.push(`/courses/${courseId}/lessons/${lessonId}`);
};

const loadCourse = async () => {
  isLoading.value = true;
  try {
    console.log('Cargando curso ID:', courseId);
    const response = await api.get(`/courses/${courseId}`);
    console.log('Respuesta completa:', response);
    console.log('Curso:', response.data.course);
    
    course.value = response.data.course;
    lessons.value = response.data.lessons || [];
    totalLessons.value = response.data.totalLessons || 0;
    completedLessons.value = response.data.completedLessons || 0;
    
    console.log('Curso cargado correctamente');
  } catch (error) {
    console.error('Error en loadCourse:', error);
    if (error.response) {
      console.error('Respuesta del error:', error.response.data);
    }
    router.push('/courses');
  } finally {
    isLoading.value = false;
  }
};

const checkEnrollment = async () => {
  try {
    const response = await api.get('/courses/my-courses');
    const enrolledCourses = response.data.courses;
    isEnrolled.value = enrolledCourses.some(c => c._id === courseId);
    console.log('📌 Estado de inscripción:', isEnrolled.value);
  } catch (error) {
    console.error('Error verificando inscripción:', error);
    isEnrolled.value = false;
  }
};

const enrollCourse = async () => {
  isEnrolling.value = true;
  try {
    await api.post(`/courses/${courseId}/enroll`);
    isEnrolled.value = true;
    await loadCourse();
    alert('🎉 ¡Inscripción exitosa! Ahora puedes ver las lecciones.');
  } catch (error) {
    console.error('Error:', error);
    const msg = error.response?.data?.msg || 'Error al inscribirse';
    
    if (msg.includes('Ya estás inscrito')) {
      isEnrolled.value = true;
      await loadCourse();
      alert('✅ Ya estabas inscrito en este curso.');
    } else {
      alert(msg);
    }
  } finally {
    isEnrolling.value = false;
  }
};

const completeLesson = async (lessonId) => {
  if (!isEnrolled.value) {
    alert('Debes inscribirte primero para completar lecciones');
    return;
  }
  
  isCompleting.value = lessonId;
  try {
    await api.post(`/courses/${courseId}/lessons/${lessonId}/complete`);
    await loadCourse();
    await checkEnrollment();
  } catch (error) {
    console.error('Error:', error);
    alert('Error al marcar lección completada');
  } finally {
    isCompleting.value = null;
  }
};

const addLesson = async () => {
  console.log('📝 Enviando lección:', newLesson.value);
  try {
    const response = await api.post(`/courses/${courseId}/lessons`, newLesson.value);
    console.log('✅ Respuesta:', response.data);
    newLesson.value = { title: '', content: '', videoUrl: '', order: 0, duration: 0 };
    await loadCourse();
    alert('✅ Lección creada exitosamente');
  } catch (error) {
    console.error('❌ Error en addLesson:', error);
    console.error('Respuesta del error:', error.response?.data);
    alert(error.response?.data?.msg || 'Error al crear lección');
  }
};

const openEditLessonModal = (lesson) => {
  editLesson.value = {
    id: lesson._id,
    title: lesson.title,
    content: lesson.content,
    videoUrl: lesson.videoUrl || '',
    order: lesson.order,
    duration: lesson.duration || 0
  };
  showEditLessonModal.value = true;
};

const updateLesson = async () => {
  try {
    await api.put(`/courses/${courseId}/lessons/${editLesson.value.id}`, {
      title: editLesson.value.title,
      content: editLesson.value.content,
      videoUrl: editLesson.value.videoUrl,
      order: editLesson.value.order,
      duration: editLesson.value.duration
    });
    showEditLessonModal.value = false;
    await loadCourse();
    alert('✅ Lección actualizada exitosamente');
  } catch (error) {
    console.error('Error:', error);
    alert(error.response?.data?.msg || 'Error al actualizar lección');
  }
};

const confirmDeleteLesson = (lesson) => {
  if (confirm(`¿Estás seguro de eliminar la lección "${lesson.title}"?\n\n⚠️ Se perderá el progreso de los usuarios en esta lección.`)) {
    deleteLesson(lesson._id);
  }
};

const deleteLesson = async (lessonId) => {
  try {
    await api.delete(`/courses/${courseId}/lessons/${lessonId}`);
    await loadCourse();
    alert('✅ Lección eliminada exitosamente');
  } catch (error) {
    console.error('Error:', error);
    alert(error.response?.data?.msg || 'Error al eliminar lección');
  }
};

const goBack = () => {
  router.push('/courses');
};

onMounted(async () => {
  await checkEnrollment();
  await loadCourse();
});
</script>

<style scoped>

.container {
  max-width: 1000px;
  margin: 0 auto;
  padding: 2rem;
}
.btn-back {
  background: none;
  border: none;
  color: #42b983;
  cursor: pointer;
  font-size: 1rem;
  margin-bottom: 1rem;
  padding: 0.5rem 0;
}
.btn-back:hover {
  text-decoration: underline;
}
.course-header {
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  margin-bottom: 2rem;
}
.course-banner {
  width: 100%;
  height: 200px;
  object-fit: cover;
}
.course-info {
  padding: 1.5rem;
}
.course-info h1 {
  margin-bottom: 0.5rem;
  color: #333;
}
.course-info p {
  color: #666;
  margin-bottom: 1rem;
  line-height: 1.5;
}
.enrollment-section {
  margin: 1rem 0;
}
.btn-enroll {
  background: #42b983;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: bold;
}
.btn-enroll:hover {
  background: #3aa876;
}
.btn-enroll:disabled {
  background: #ccc;
  cursor: not-allowed;
}
.enrolled-badge {
  background: #e8f5e9;
  color: #2e7d32;
  padding: 0.75rem 1rem;
  border-radius: 4px;
  display: inline-block;
  font-weight: bold;
}
.enrollment-message {
  text-align: center;
  padding: 2rem;
  background: #f9f9f9;
  border-radius: 8px;
  color: #666;
}
.progress-section {
  margin-top: 1rem;
}
.progress-bar {
  background: #e0e0e0;
  border-radius: 10px;
  height: 8px;
  overflow: hidden;
}
.progress-fill {
  background: #42b983;
  border-radius: 10px;
  height: 100%;
  transition: width 0.3s;
}
.progress-text {
  display: block;
  font-size: 0.8rem;
  color: #666;
  margin-top: 0.5rem;
}
.lessons-section h2 {
  margin-bottom: 1rem;
  color: #333;
}
.lessons-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.lesson-card {
  background: white;
  border-radius: 8px;
  padding: 1rem;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: all 0.2s;
  cursor: pointer;
}
.lesson-card.completed {
  background: #f0f9f0;
  border-left: 4px solid #42b983;
}
.lesson-info {
  display: flex;
  gap: 1rem;
  align-items: flex-start;
  flex: 1;
}
.lesson-order {
  background: #42b983;
  color: white;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  flex-shrink: 0;
}
.lesson-details {
  flex: 1;
}
.lesson-details h3 {
  margin-bottom: 0.25rem;
  color: #333;
}
.lesson-details p {
  color: #666;
  font-size: 0.9rem;
  margin-bottom: 0.5rem;
  line-height: 1.4;
}
.lesson-duration {
  font-size: 0.8rem;
  color: #999;
}
.lesson-meta {
  margin-top: 0.5rem;
}
.lesson-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.admin-lesson-actions {
  display: flex;
  gap: 0.5rem;
}
.btn-edit-lesson, .btn-delete-lesson {
  background: none;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 4px;
  transition: background 0.2s;
}
.btn-edit-lesson {
  color: #3498db;
}
.btn-edit-lesson:hover {
  background: #e3f2fd;
}
.btn-delete-lesson {
  color: #e74c3c;
}
.btn-delete-lesson:hover {
  background: #ffebee;
}
.btn-complete {
  background: #42b983;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.9rem;
}
.btn-complete:hover {
  background: #3aa876;
}
.btn-complete:disabled {
  background: #ccc;
  cursor: not-allowed;
}
.completed-badge {
  color: #42b983;
  font-weight: bold;
  font-size: 0.9rem;
}
.empty-lessons {
  text-align: center;
  padding: 2rem;
  background: #f9f9f9;
  border-radius: 8px;
  color: #666;
}
.add-lesson {
  margin-top: 2rem;
  padding: 1.5rem;
  background: white;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}
.add-lesson h3 {
  margin-bottom: 1rem;
  color: #333;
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
.form-group textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}
.form-row {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
}
.small-input {
  flex: 1;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
}
.form-group small {
  display: block;
  font-size: 0.7rem;
  color: #999;
  margin-top: 0.25rem;
}
.btn-add {
  background: #42b983;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
}
.btn-add:hover {
  background: #3aa876;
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
.loading {
  text-align: center;
  padding: 3rem;
  color: #666;
}
</style>