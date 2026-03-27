// frontend/src/stores/auth.js
import { defineStore } from 'pinia';
import api from '../utils/axios';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: JSON.parse(localStorage.getItem('user')) || null,
    token: localStorage.getItem('token') || null,
    isLoading: false
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
    isAdmin: (state) => state.user?.role === 'admin',
    fullName: (state) => state.user?.fullName || state.user?.email || '',
    firstName: (state) => state.user?.firstName || '',
    lastName: (state) => state.user?.lastName || ''
  },

  actions: {
    async register(firstName, lastName, email, password) {
      this.isLoading = true;
      try {
        const response = await api.post('/auth/register', { 
          firstName, 
          lastName, 
          email, 
          password 
        });
        return { success: true, data: response.data };
      } catch (error) {
        const errorMsg = error.response?.data?.msg || 
                         error.response?.data?.errors?.[0]?.mensaje || 
                         'Error en el registro';
        return {
          success: false,
          message: errorMsg
        };
      } finally {
        this.isLoading = false;
      }
    },

    async login(email, password) {
      this.isLoading = true;
      try {
        const response = await api.post('/auth/login', { email, password });
        const { token, user } = response.data;
        
        this.token = token;
        this.user = user;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        
        return { success: true, data: response.data };
      } catch (error) {
        return {
          success: false,
          message: error.response?.data?.msg || 'Error en el login'
        };
      } finally {
        this.isLoading = false;
      }
    },

    async loadUser() {
      if (!this.token) return;
      
      try {
        const response = await api.get('/auth/perfil');
        this.user = response.data.user;
        localStorage.setItem('user', JSON.stringify(this.user));
      } catch (error) {
        this.logout();
      }
    },

    logout() {
      this.token = null;
      this.user = null;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  }
});