import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const authStore = (window as any).__authStore;
      if (authStore) authStore.getState().logout();
    }
    return Promise.reject(error);
  }
);

export default api;

// Auth API
export const authAPI = {
  register: (data: { name: string; email: string; password: string }) => api.post('/auth/register', data),
  login: (data: { email: string; password: string }) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data: { name?: string; avatar?: string }) => api.put('/auth/profile', data),
  updateSettings: (data: any) => api.put('/auth/settings', data),
  changePassword: (data: { currentPassword: string; newPassword: string }) => api.put('/auth/change-password', data),
};

// Tasks API
export const tasksAPI = {
  getAll: (params?: any) => api.get('/tasks', { params }),
  getOne: (id: string) => api.get(`/tasks/${id}`),
  create: (data: any) => api.post('/tasks', data),
  update: (id: string, data: any) => api.put(`/tasks/${id}`, data),
  delete: (id: string) => api.delete(`/tasks/${id}`),
  updateStatus: (id: string, status: string) => api.patch(`/tasks/${id}/status`, { status }),
  reorder: (tasks: { id: string; order: number; status: string }[]) => api.put('/tasks/reorder', { tasks }),
  batch: (ids: string[], action: string) => api.post('/tasks/batch', { ids, action }),
  // Subtasks
  getSubtasks: (taskId: string) => api.get(`/tasks/${taskId}/subtasks`),
  createSubtask: (taskId: string, data: any) => api.post(`/tasks/${taskId}/subtasks`, data),
  updateSubtask: (taskId: string, subtaskId: string, data: any) => api.put(`/tasks/${taskId}/subtasks/${subtaskId}`, data),
  deleteSubtask: (taskId: string, subtaskId: string) => api.delete(`/tasks/${taskId}/subtasks/${subtaskId}`),
};

// Pomodoro API
export const pomodoroAPI = {
  createSession: (data: any) => api.post('/pomodoro/sessions', data),
  getSessions: (params?: any) => api.get('/pomodoro/sessions', { params }),
  getToday: () => api.get('/pomodoro/today'),
  getWeekly: () => api.get('/pomodoro/weekly'),
  getSettings: () => api.get('/pomodoro/settings'),
  updateSettings: (data: any) => api.put('/pomodoro/settings', data),
};

// Stats API
export const statsAPI = {
  getDaily: (date?: string) => api.get('/stats/daily', { params: { date } }),
  getWeekly: () => api.get('/stats/weekly'),
  getTags: () => api.get('/stats/tags'),
  getHeatmap: () => api.get('/stats/heatmap'),
  getInsights: () => api.get('/stats/insights'),
  getQuote: () => api.get('/stats/quote'),
};

// Achievements API
export const achievementsAPI = {
  getAll: () => api.get('/achievements'),
  getUnlocked: () => api.get('/achievements/unlocked'),
  check: (data: any) => api.post('/achievements/check', data),
};

// Export API
export const exportAPI = {
  tasks: (format?: string) => api.get('/export/tasks', { params: { format }, responseType: 'blob' }),
  sessions: (format?: string) => api.get('/export/sessions', { params: { format }, responseType: 'blob' }),
};
