import axios from 'axios';

const api = axios.create({
  baseURL: '/api'
});

// Attach Authorization header if token exists
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('civic_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (userData) => api.post('/auth/register', userData),
  getMe: () => api.get('/auth/me'),
  getDemoUsers: () => api.get('/auth/demo-users'),
  demoLogin: (role, department) => api.post('/auth/demo-login', { role, department })
};

export const issueAPI = {
  getAll: (params) => api.get('/issues', { params }),
  getById: (id) => api.get(`/issues/${id}`),
  create: (formData) => api.post('/issues', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  upvote: (id) => api.post(`/issues/${id}/upvote`),
  startWork: (id) => api.patch(`/issues/${id}/start`),
  resolve: (id, formData) => api.post(`/issues/${id}/resolve`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  verify: (id, data) => api.post(`/issues/${id}/verify`, data)
};

export const adminAPI = {
  getKPIs: () => api.get('/admin/kpis'),
  getWorkers: (department) => api.get('/admin/workers', { params: { department } }),
  getHeatmap: () => api.get('/admin/heatmap'),
  assignWorker: (issueId, workerId) => api.post('/admin/assign', { issueId, workerId }),
  triggerSLACheck: () => api.post('/admin/trigger-sla-check')
};

export const aiAPI = {
  analyzeImage: (imageUrl, categoryHint) => api.post('/ai/analyze-image', { imageUrl, categoryHint }),
  checkDuplicate: (latitude, longitude, category) => api.post('/ai/check-duplicate', { latitude, longitude, category }),
  chat: (message, userRole) => api.post('/ai/chat', { message, userRole })
};

export const reportsAPI = {
  getPerformance: () => api.get('/reports/performance'),
  getCitizenKarma: () => api.get('/reports/citizen-karma'),
  exportCsvUrl: '/api/reports/export-csv'
};

export default api;
