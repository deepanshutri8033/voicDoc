// API base URL - uses Vite proxy in dev, direct URL in production
const API_BASE = '/api';

/**
 * Make an authenticated API request
 */
const apiRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem('voicedoc_token');

  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  // Don't set Content-Type for FormData (file uploads)
  if (options.body instanceof FormData) {
    delete config.headers['Content-Type'];
  }

  const response = await fetch(`${API_BASE}${endpoint}`, config);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
};

// Auth API
export const authAPI = {
  login: (email, password) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (userData) =>
    apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    }),

  getMe: () => apiRequest('/auth/me'),

  updateProfile: (data) =>
    apiRequest('/auth/me', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
};

// Patient API
export const patientAPI = {
  getAll: (params = '') => apiRequest(`/patients${params ? `?${params}` : ''}`),
  getOne: (id) => apiRequest(`/patients/${id}`),
  create: (data) => apiRequest('/patients', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => apiRequest(`/patients/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => apiRequest(`/patients/${id}`, { method: 'DELETE' }),
  addVisit: (id, data) => apiRequest(`/patients/${id}/visits`, { method: 'POST', body: JSON.stringify(data) }),
};

// Voice API
export const voiceAPI = {
  transcribe: (audioFile, language = 'hi') => {
    const formData = new FormData();
    formData.append('audio', audioFile);
    formData.append('language', language);
    return apiRequest('/voice/transcribe', { method: 'POST', body: formData });
  },
  extract: (transcript, voiceRecordId) =>
    apiRequest('/voice/extract', { method: 'POST', body: JSON.stringify({ transcript, voiceRecordId }) }),
  process: (audioFile, language = 'hi') => {
    const formData = new FormData();
    formData.append('audio', audioFile);
    formData.append('language', language);
    return apiRequest('/voice/process', { method: 'POST', body: formData });
  },
  getRecord: (id) => apiRequest(`/voice/${id}`),
};

// Risk API
export const riskAPI = {
  analyze: (data) => apiRequest('/risk/analyze', { method: 'POST', body: JSON.stringify(data) }),
  getHighRisk: () => apiRequest('/risk/high-risk'),
};

// Alert API
export const alertAPI = {
  getAll: (params = '') => apiRequest(`/alerts${params ? `?${params}` : ''}`),
  create: (data) => apiRequest('/alerts', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => apiRequest(`/alerts/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
};

// Dashboard API
export const dashboardAPI = {
  getStats: () => apiRequest('/dashboard/stats'),
  getVillageStats: () => apiRequest('/dashboard/village-stats'),
};

// Notification API
export const notificationAPI = {
  getAll: (params = '') => apiRequest(`/notifications${params ? `?${params}` : ''}`),
  markAsRead: (id) => apiRequest(`/notifications/${id}/read`, { method: 'PUT' }),
  markAllAsRead: () => apiRequest('/notifications/read-all', { method: 'PUT' }),
  send: (data) => apiRequest('/notifications/send', { method: 'POST', body: JSON.stringify(data) }),
};

export default apiRequest;
