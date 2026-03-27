<!-- frontend/src/views/LessonView.vue -->
<template>
  <div class="container">
    <div v-if="isLoading" class="loading">Cargando lección...</div>
    
    <div v-else-if="lesson" class="lesson-detail">
      <button @click="goBack" class="btn-back">← Volver al curso</button>
      
      <div class="lesson-header">
        <h1>{{ lesson.title }}</h1>
        <div class="lesson-meta">
          <span class="duration">⏱️ {{ lesson.duration }} minutos</span>
          <span class="order">Lección {{ lesson.order }}</span>
        </div>
      </div>
      
      <div class="lesson-content">
        <p>{{ lesson.content }}</p>
        
        <div v-if="lesson.videoUrl" class="video-container">
          <iframe 
            :src="lesson.videoUrl" 
            frameborder="0" 
            allowfullscreen
          ></iframe>
        </div>
      </div>
      
      <div class="lesson-actions">
        <button 
          v-if="!isCompleted" 
          @click="markAsCompleted" 
          class="btn-complete"
          :disabled="isCompleting"
        >
          {{ isCompleting ? 'Guardando...' : '✓ Marcar como completada' }}
        </button>
        <div v-else class="completed-badge">
          ✅ Lección completada
        </div>
        
        <div class="navigation">
          <button 
            v-if="prevLesson" 
            @click="goToLesson(prevLesson._id)" 
            class="btn-nav"
          >
            ← Lección anterior
          </button>
          <button 
            v-if="nextLesson" 
            @click="goToLesson(nextLesson._id)" 
            class="btn-nav"
          >
            Siguiente lección →
          </button>
        </div>
      </div>
    </div>
    
    <div v-else class="error">
      <p>No se pudo cargar la lección</p>
      <button @click="goBack" class="btn-back">Volver al curso</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import api from '../utils/axios';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const courseId = route.params.courseId;
const lessonId = route.params.lessonId;
const lesson = ref(null);
const prevLesson = ref(null);
const nextLesson = ref(null);
const isCompleted = ref(false);
const isLoading = ref(false);
const isCompleting = ref(false);

const loadLesson = async () => {
  isLoading.value = true;
  try {
    // Obtener el curso con todas las lecciones
    const response = await api.get(`/courses/${courseId}`);
    const lessons = response.data.lessons;
    
    // Encontrar la lección actual
    const currentIndex = lessons.findIndex(l => l._id === lessonId);
    if (currentIndex === -1) {
      throw new Error('Lección no encontrada');
    }
    
    lesson.value = lessons[currentIndex];
    isCompleted.value = lesson.value.completed || false;
    
    // Lección anterior y siguiente
    if (currentIndex > 0) {
      prevLesson.value = lessons[currentIndex - 1];
    }
    if (currentIndex < lessons.length - 1) {
      nextLesson.value = lessons[currentIndex + 1];
    }
  } catch (error) {
    console.error('Error:', error);
    router.push(`/courses/${courseId}`);
  } finally {
    isLoading.value = false;
  }
};

const markAsCompleted = async () => {
  isCompleting.value = true;
  try {
    await api.post(`/courses/${courseId}/lessons/${lessonId}/complete`);
    isCompleted.value = true;
    // Actualizar el progreso en el curso
    alert('✅ Lección completada');
  } catch (error) {
    console.error('Error:', error);
    alert('Error al marcar lección completada');
  } finally {
    isCompleting.value = false;
  }
};

const goToLesson = (newLessonId) => {
  router.push(`/courses/${courseId}/lessons/${newLessonId}`);
};

const goBack = () => {
  router.push(`/courses/${courseId}`);
};

onMounted(() => {
  loadLesson();
});
</script>

<style scoped>
.container {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
  min-height: 100vh;
  background: #f5f5f5;
}
.lesson-detail {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}
.btn-back {
  background: none;
  border: none;
  color: #42b983;
  cursor: pointer;
  font-size: 1rem;
  margin-bottom: 1rem;
}
.btn-back:hover {
  text-decoration: underline;
}
.lesson-header {
  margin-bottom: 1.5rem;
  border-bottom: 2px solid #e8f5e9;
  padding-bottom: 1rem;
}
.lesson-header h1 {
  color: #2e7d32;
  margin-bottom: 0.5rem;
}
.lesson-meta {
  display: flex;
  gap: 1rem;
  color: #666;
  font-size: 0.9rem;
}
.lesson-content {
  line-height: 1.6;
  color: #333;
  margin-bottom: 2rem;
}
.lesson-content p {
  white-space: pre-line;
}
.video-container {
  margin-top: 1.5rem;
  position: relative;
  padding-bottom: 56.25%;
  height: 0;
}
.video-container iframe {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border-radius: 8px;
}
.lesson-actions {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-top: 2rem;
  padding-top: 1rem;
  border-top: 1px solid #e0e0e0;
}
.btn-complete {
  background: #2e7d32;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
}
.btn-complete:hover {
  background: #1b5e20;
}
.completed-badge {
  background: #e8f5e9;
  color: #2e7d32;
  padding: 0.75rem;
  border-radius: 8px;
  text-align: center;
  font-weight: bold;
}
.navigation {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  margin-top: 0.5rem;
}
.btn-nav {
  background: #6c757d;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
}
.btn-nav:hover {
  background: #5a6268;
}
.loading, .error {
  text-align: center;
  padding: 3rem;
  color: #666;
}
</style>