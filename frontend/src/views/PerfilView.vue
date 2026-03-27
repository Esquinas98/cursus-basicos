<!-- frontend/src/views/PerfilView.vue -->
<template>
  <div class="container">
    <div class="card">
      <h2>Mi Perfil</h2>
      
      <!-- Avatar con opción de subir -->
      <div class="avatar-section">
        <div class="avatar-container">
          <img 
            v-if="user?.avatar" 
            :src="user.avatar" 
            alt="Avatar" 
            class="avatar-img"
          />
          <div v-else class="avatar-placeholder">
            {{ user?.firstName?.charAt(0) || '' }}{{ user?.lastName?.charAt(0) || '' }}
          </div>
          <button @click="openAvatarModal" class="edit-avatar-btn" title="Cambiar foto">
            📷
          </button>
        </div>
      </div>
      
      <div class="profile-info">
        <div class="info-group">
          <label>Nombre completo</label>
          <p class="full-name">{{ user?.fullName || user?.email }}</p>
        </div>
        
        <div class="info-row">
          <div class="info-group">
            <label>Nombre</label>
            <p>{{ user?.firstName || 'No disponible' }}</p>
          </div>
          <div class="info-group">
            <label>Apellido</label>
            <p>{{ user?.lastName || 'No disponible' }}</p>
          </div>
        </div>
        
        <div class="info-group">
          <label>Email</label>
          <p>{{ user?.email }}</p>
        </div>
        
        <div class="info-group">
          <label>Rol</label>
          <p :class="user?.role === 'admin' ? 'admin-role' : 'user-role'">
            {{ user?.role === 'admin' ? '👑 Administrador' : '👤 Usuario' }}
          </p>
        </div>
        
        <div class="info-group">
          <label>Miembro desde</label>
          <p>{{ formatDate(user?.createdAt) }}</p>
        </div>
      </div>
      
      <button @click="logout" class="logout-btn">
        Cerrar Sesión
      </button>
    </div>
    
    <!-- Modal para subir avatar -->
    <div v-if="showAvatarModal" class="modal" @click.self="showAvatarModal = false">
      <div class="modal-content">
        <h2>📷 Cambiar Foto de Perfil</h2>
        
        <div class="avatar-preview">
          <img 
            v-if="avatarPreview" 
            :src="avatarPreview" 
            alt="Preview" 
            class="preview-img"
          />
          <div v-else class="preview-placeholder">
            Vista previa
          </div>
        </div>
        
        <div class="form-group">
          <label>Subir imagen</label>
          <input 
            type="file" 
            ref="fileInput"
            accept="image/jpeg,image/png,image/gif,image/webp"
            @change="handleFileSelect"
          />
          <small>Formatos permitidos: JPG, PNG, GIF, WEBP (máx 5MB)</small>
        </div>
        
        <div v-if="uploadProgress > 0" class="progress-bar">
          <div class="progress-fill" :style="{ width: uploadProgress + '%' }"></div>
          <span>{{ uploadProgress }}%</span>
        </div>
        
        <div v-if="uploadError" class="error-message">
          {{ uploadError }}
        </div>
        
        <div class="modal-buttons">
          <button 
            v-if="user?.avatar"
            type="button" 
            @click="deleteAvatar" 
            class="btn-delete"
            :disabled="isDeleting"
          >
            {{ isDeleting ? 'Eliminando...' : '🗑️ Eliminar foto' }}
          </button>
          <button type="button" @click="showAvatarModal = false" class="btn-cancel">Cancelar</button>
          <button 
            type="button" 
            @click="uploadAvatar" 
            class="btn-save"
            :disabled="!selectedFile || isUploading"
          >
            {{ isUploading ? 'Subiendo...' : 'Guardar Cambios' }}
          </button>
        </div>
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
const { user } = storeToRefs(authStore);

const showAvatarModal = ref(false);
const selectedFile = ref(null);
const avatarPreview = ref('');
const isUploading = ref(false);
const isDeleting = ref(false);
const uploadProgress = ref(0);
const uploadError = ref('');
const fileInput = ref(null);

const formatDate = (date) => {
  if (!date) return 'No disponible';
  return new Date(date).toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

const openAvatarModal = () => {
  avatarPreview.value = user.value?.avatar || '';
  selectedFile.value = null;
  uploadError.value = '';
  showAvatarModal.value = true;
};

const handleFileSelect = (event) => {
  const file = event.target.files[0];
  if (!file) return;
  
  // Validar tipo
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    uploadError.value = 'Formato no válido. Usa JPG, PNG, GIF o WEBP';
    selectedFile.value = null;
    avatarPreview.value = user.value?.avatar || '';
    return;
  }
  
  // Validar tamaño (5MB)
  if (file.size > 5 * 1024 * 1024) {
    uploadError.value = 'La imagen no puede superar los 5MB';
    selectedFile.value = null;
    avatarPreview.value = user.value?.avatar || '';
    return;
  }
  
  selectedFile.value = file;
  uploadError.value = '';
  
  // Crear preview
  const reader = new FileReader();
  reader.onload = (e) => {
    avatarPreview.value = e.target.result;
  };
  reader.readAsDataURL(file);
};

const uploadAvatar = async () => {
  if (!selectedFile.value) return;
  
  isUploading.value = true;
  uploadProgress.value = 0;
  uploadError.value = '';
  
  const formData = new FormData();
  formData.append('avatar', selectedFile.value);
  
  try {
    const response = await api.post('/auth/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      onUploadProgress: (progressEvent) => {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        uploadProgress.value = percentCompleted;
      }
    });
    
    // Actualizar store
    authStore.user = response.data.user;
    localStorage.setItem('user', JSON.stringify(response.data.user));
    
    showAvatarModal.value = false;
    alert('✅ Foto de perfil actualizada exitosamente');
  } catch (error) {
    console.error('Error:', error);
    uploadError.value = error.response?.data?.msg || 'Error al subir la imagen';
  } finally {
    isUploading.value = false;
    uploadProgress.value = 0;
  }
};

const deleteAvatar = async () => {
  if (!confirm('¿Estás seguro de eliminar tu foto de perfil?')) return;
  
  isDeleting.value = true;
  try {
    await api.delete('/auth/avatar');
    
    // Actualizar store
    authStore.user = { ...authStore.user, avatar: null };
    localStorage.setItem('user', JSON.stringify(authStore.user));
    
    avatarPreview.value = '';
    selectedFile.value = null;
    if (fileInput.value) fileInput.value.value = '';
    
    alert('✅ Foto de perfil eliminada');
  } catch (error) {
    console.error('Error:', error);
    alert(error.response?.data?.msg || 'Error al eliminar foto');
  } finally {
    isDeleting.value = false;
  }
};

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
  background: linear-gradient(135deg, #1a472a 0%, #2e7d32 50%, #42b983 100%);
  padding: 2rem;
}
.card {
  background: white;
  padding: 2rem;
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.2);
  width: 100%;
  max-width: 500px;
}
h2 {
  text-align: center;
  margin-bottom: 1.5rem;
  color: #2e7d32;
}

/* Avatar section */
.avatar-section {
  display: flex;
  justify-content: center;
  margin-bottom: 1.5rem;
}
.avatar-container {
  position: relative;
}
.avatar-img {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid #2e7d32;
}
.avatar-placeholder {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: linear-gradient(135deg, #2e7d32, #1a472a);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2.5rem;
  font-weight: bold;
  color: white;
  border: 3px solid #2e7d32;
}
.edit-avatar-btn {
  position: absolute;
  bottom: 0;
  right: 0;
  background: #2e7d32;
  color: white;
  border: none;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  cursor: pointer;
  font-size: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
}
.edit-avatar-btn:hover {
  background: #1b5e20;
}

.profile-info {
  margin-bottom: 1.5rem;
}
.info-row {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
}
.info-group {
  flex: 1;
  margin-bottom: 1rem;
}
.info-group label {
  display: block;
  font-size: 0.75rem;
  text-transform: uppercase;
  color: #888;
  letter-spacing: 0.5px;
  margin-bottom: 0.25rem;
}
.info-group p {
  font-size: 1rem;
  color: #333;
  padding: 0.5rem;
  background: #f8f9fa;
  border-radius: 8px;
  word-break: break-all;
}
.full-name {
  font-size: 1.2rem;
  font-weight: bold;
  color: #2e7d32;
}
.admin-role {
  color: #e74c3c;
  font-weight: bold;
}
.user-role {
  color: #2e7d32;
  font-weight: bold;
}
.logout-btn {
  width: 100%;
  padding: 0.75rem;
  background: #e74c3c;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  transition: background 0.2s;
}
.logout-btn:hover {
  background: #c0392b;
}

/* Modal */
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
  border-radius: 16px;
  width: 90%;
  max-width: 450px;
}
.modal-content h2 {
  text-align: center;
  margin-bottom: 1rem;
  color: #2e7d32;
}
.avatar-preview {
  display: flex;
  justify-content: center;
  margin-bottom: 1rem;
}
.preview-img {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #2e7d32;
}
.preview-placeholder {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: #e0e0e0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #666;
  font-size: 0.9rem;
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
.form-group input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 1rem;
}
.form-group small {
  display: block;
  font-size: 0.7rem;
  color: #999;
  margin-top: 0.25rem;
}
.progress-bar {
  background: #e0e0e0;
  border-radius: 10px;
  height: 8px;
  margin: 0.5rem 0;
  position: relative;
}
.progress-fill {
  background: #2e7d32;
  border-radius: 10px;
  height: 100%;
  transition: width 0.3s;
}
.progress-bar span {
  position: absolute;
  right: 0;
  top: -20px;
  font-size: 0.7rem;
  color: #666;
}
.error-message {
  color: #e74c3c;
  font-size: 0.8rem;
  margin: 0.5rem 0;
  text-align: center;
}
.modal-buttons {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 1.5rem;
}
.btn-delete {
  background: #e74c3c;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
}
.btn-delete:hover {
  background: #c0392b;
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
.btn-save:disabled {
  background: #ccc;
  cursor: not-allowed;
}
</style>