import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('rf_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const path = window.location.pathname;
      if (path !== '/login' && path !== '/register' && path !== '/') {
        localStorage.removeItem('rf_token');
        localStorage.removeItem('rf_user');
        window.dispatchEvent(new Event('rf:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.response?.data?.error) return error.response.data.error;
  if (error?.message) return error.message;
  return fallback;
};

export const authApi = {
  register: (data) => api.post('/api/auth/register', data),
  login: (data) => api.post('/api/auth/login', data),
};

export const userApi = {
  getProfile: () => api.get('/api/users/profile'),
  updateProfile: (data) => api.put('/api/users/profile', data),
  getAllUsers: () => api.get('/api/users'),
  getStats: () => api.get('/api/users/stats'),
};

export const planApi = {
  getActivePlans: () => api.get('/api/plans'),
  getAllPlans: () => api.get('/api/plans/all'),
  getPlanById: (id) => api.get(`/api/plans/${id}`),
  createPlan: (data) => api.post('/api/plans', data),
  updatePlan: (id, data) => api.put(`/api/plans/${id}`, data),
  togglePlan: (id) => api.patch(`/api/plans/${id}/toggle`),
  deletePlan: (id) => api.delete(`/api/plans/${id}`),
};

export const subscriptionApi = {
  subscribe: (data) => api.post('/api/subscriptions', data),
  getActive: () => api.get('/api/subscriptions/active'),
  getMyHistory: () => api.get('/api/subscriptions/my'),
  getAllSubscriptions: () => api.get('/api/subscriptions'),
  getStats: () => api.get('/api/subscriptions/stats'),
  renew: (id, data) => api.post(`/api/subscriptions/${id}/renew`, data || {}),
  upgrade: (id, data) => api.post(`/api/subscriptions/${id}/upgrade`, data),
  toggleAutoRenew: (id, autoRenew) => api.patch(`/api/subscriptions/${id}/auto-renew`, { autoRenew }),
  cancel: (id, data) => api.post(`/api/subscriptions/${id}/cancel`, data || {}),
  forceExpire: (id) => api.post(`/api/subscriptions/${id}/force-expire`),
  processExpirations: () => api.post('/api/subscriptions/process-expirations'),
};

export const paymentApi = {
  getMyPayments: () => api.get('/api/payments/my'),
  getAllPayments: () => api.get('/api/payments'),
  getStats: () => api.get('/api/payments/stats'),
  authorize: (data) => api.post('/api/payments/authorize', data),
  refund: (transactionId) => api.post(`/api/payments/${transactionId}/refund`),
};

export default api;
