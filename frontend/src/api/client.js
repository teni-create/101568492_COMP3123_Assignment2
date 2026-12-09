import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1';
export const API_ORIGIN = API_BASE_URL.replace(/\/api\/v1\/?$/, '');

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { Accept: 'application/json' }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !/\/user\/(login|signup)$/.test(error.config?.url || '')) {
      window.dispatchEvent(new CustomEvent('session:expired'));
    }
    return Promise.reject(error);
  }
);

export function errorMessage(error) {
  if (error.response?.status === 429) return 'Too many attempts. Wait a moment, then try again.';
  const payload = error.response?.data;
  if (payload?.errors?.length) return payload.errors.map((item) => item.message).join(' ');
  return payload?.message || error.message || 'Something went wrong. Please try again.';
}

export default api;
