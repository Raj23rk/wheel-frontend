import axios from 'axios';

const getBaseUrl = (): string => {
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }
  if (typeof window !== 'undefined' && window.location.hostname === 'localhost') {
    return 'http://localhost:3000/api';
  }
  return 'https://wheel-backend-mq3z.onrender.com/api';
};

const api = axios.create({
  baseURL: getBaseUrl(),
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach admin token
api.interceptors.request.use((config) => {
  const adminToken = sessionStorage.getItem('adminToken');
  const otpToken = sessionStorage.getItem('otpToken');

  if (config.url?.startsWith('/admin') && adminToken) {
    config.headers.Authorization = `Bearer ${adminToken}`;
  } else if (otpToken && !config.url?.startsWith('/admin')) {
    config.headers.Authorization = `Bearer ${otpToken}`;
  }

  return config;
});

// Response interceptor to handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const url = error.config?.url || '';
      if (url.startsWith('/admin')) {
        sessionStorage.removeItem('adminToken');
        sessionStorage.removeItem('adminUser');
        if (!window.location.pathname.includes('/admin/login')) {
          window.location.href = '/admin/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

/**
 * Safely extract an array from either a flat array response
 * or a paginated `{ data: [...], total, page, pages }` response.
 * Usage: const items = extractList(res.data);
 */
export function extractList<T>(responseData: T[] | { data: T[] } | any): T[] {
  if (Array.isArray(responseData)) return responseData;
  if (responseData && Array.isArray(responseData.data)) return responseData.data;
  return [];
}

export default api;
