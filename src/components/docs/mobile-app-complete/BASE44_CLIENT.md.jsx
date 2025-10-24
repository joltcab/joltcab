# 🔌 Base44 API Client

## src/api/base44Client.js

```javascript
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'YOUR_BASE44_APP_URL/api';

class Base44Client {
  constructor() {
    this.token = null;
    this.axios = axios.create({
      baseURL: API_URL,
      timeout: 30000,
    });

    // Request interceptor
    this.axios.interceptors.request.use(
      async (config) => {
        const token = await this.getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor
    this.axios.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          await this.clearToken();
          // Redirect to login
        }
        return Promise.reject(error);
      }
    );
  }

  async getToken() {
    if (!this.token) {
      this.token = await AsyncStorage.getItem('auth_token');
    }
    return this.token;
  }

  async setToken(token) {
    this.token = token;
    await AsyncStorage.setItem('auth_token', token);
  }

  async clearToken() {
    this.token = null;
    await AsyncStorage.removeItem('auth_token');
  }

  // Auth
  auth = {
    login: async (email, password) => {
      const response = await this.axios.post('/auth/login', { email, password });
      await this.setToken(response.data.token);
      return response.data.user;
    },

    register: async (userData) => {
      const response = await this.axios.post('/auth/register', userData);
      await this.setToken(response.data.token);
      return response.data.user;
    },

    me: async () => {
      const response = await this.axios.get('/auth/me');
      return response.data;
    },

    logout: async () => {
      await this.clearToken();
    },

    updateMe: async (data) => {
      const response = await this.axios.patch('/auth/me', data);
      return response.data;
    },
  };

  // Entities
  entities = {
    Ride: {
      create: async (data) => {
        const response = await this.axios.post('/entities/ride', data);
        return response.data;
      },

      list: async () => {
        const response = await this.axios.get('/entities/ride');
        return response.data;
      },

      get: async (id) => {
        const response = await this.axios.get(`/entities/ride/${id}`);
        return response.data;
      },

      update: async (id, data) => {
        const response = await this.axios.patch(`/entities/ride/${id}`, data);
        return response.data;
      },

      filter: async (filters) => {
        const response = await this.axios.post('/entities/ride/filter', filters);
        return response.data;
      },
    },

    DriverProfile: {
      filter: async (filters) => {
        const response = await this.axios.post('/entities/driverprofile/filter', filters);
        return response.data;
      },

      update: async (id, data) => {
        const response = await this.axios.patch(`/entities/driverprofile/${id}`, data);
        return response.data;
      },
    },

    Wallet: {
      filter: async (filters) => {
        const response = await this.axios.post('/entities/wallet/filter', filters);
        return response.data;
      },
    },

    Transaction: {
      filter: async (filters) => {
        const response = await this.axios.post('/entities/transaction/filter', filters);
        return response.data;
      },
    },
  };

  // Functions
  functions = {
    invoke: async (functionName, data) => {
      const response = await this.axios.post(`/functions/${functionName}`, data);
      return response.data;
    },
  };

  // Integrations
  integrations = {
    Core: {
      UploadFile: async ({ file }) => {
        const formData = new FormData();
        formData.append('file', {
          uri: file.uri,
          type: file.type,
          name: file.fileName || 'upload.jpg',
        });

        const response = await this.axios.post('/integrations/core/uploadfile', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        return response.data;
      },
    },
  };
}

export const base44 = new Base44Client();
``