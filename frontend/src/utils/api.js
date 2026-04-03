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
  
  // 1. Get response text first to handle empty or non-JSON responses safely
  const responseText = await response.text();
  let data = {};
  
  try {
    // 2. Parse only if text is non-empty
    data = responseText ? JSON.parse(responseText) : {};
  } catch (err) {
    console.error('Failed to parse JSON response:', responseText, err);
    // If not JSON, but not ok, throw the raw text or generic error
    if (!response.ok) {
      throw new Error(responseText || 'Server returned an invalid response');
    }
    // If ok but not JSON, just return an empty object or the text if relevant
    return { message: responseText };
  }

  // 3. Handle non-ok responses with parsed data or fallback
  if (!response.ok) {
    // Check for 401 (Unauthorized) - reseeded DB often causes this with stale tokens
    if (response.status === 401) {
      localStorage.removeItem('voicedoc_token');
      localStorage.removeItem('voicedoc_user');
      // Redirect to login if not already there to prevent infinite loops
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login?error=session_expired';
      }
    }

    const errorMessage = data.message || data.error || response.statusText || 'Something went wrong';
    throw new Error(errorMessage);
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

  getSupervisors: () => apiRequest('/auth/supervisors'),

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
  getHistory: () => apiRequest('/patients/me/history'), // For citizen health records
};

// Voice API
export const voiceAPI = {
  transcribe: (audioFile, language = 'hi') => {
    const formData = new FormData();
    formData.append('audio', audioFile);
    formData.append('language', language);
    return apiRequest('/voice/transcribe', { method: 'POST', body: formData });
  },
  transcribeOnly: (audioFile, language = 'hi') => {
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

// AI API
export const aiAPI = {
  chat: (message) => 
    apiRequest('/ai/chat', { 
      method: 'POST', 
      body: JSON.stringify({ message }) 
    }),
};

// Messaging API
export const messageAPI = {
  getRecentChats: () => apiRequest('/messages'),
  getHistory: (userId) => apiRequest(`/messages/${userId}`),
  getHistoryByRoom: (roomId) => apiRequest(`/messages/history/${roomId}`),
  send: (receiverId, text) => 
    apiRequest('/messages', { 
      method: 'POST', 
      body: JSON.stringify({ receiverId, text }) 
    }),
};

// Vaccination API
export const vaccinationAPI = {
  getMe: () => apiRequest('/vaccinations/me'),
  getUpcoming: () => apiRequest('/vaccinations/upcoming'),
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

// Supervisor API
export const supervisorAPI = {
  getWorkers: () => apiRequest('/supervisor/workers'),
  getWorkerDetails: (id) => apiRequest(`/supervisor/workers/${id}`),
  sendEmergencyMessage: (data) => apiRequest('/supervisor/messages/send', { method: 'POST', body: JSON.stringify(data) }),
  assignTask: (data) => apiRequest('/supervisor/tasks/assign', { method: 'POST', body: JSON.stringify(data) }),
  getTasks: () => apiRequest('/supervisor/tasks'),
  getAshaTasks: () => apiRequest('/supervisor/asha/tasks'),
  getAshaMessages: () => apiRequest('/supervisor/asha/messages'),
  getMessages: () => apiRequest('/supervisor/messages'),
  updateTaskStatus: (id, status) => apiRequest(`/supervisor/tasks/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
};

// Notification API
export const notificationAPI = {
  getAll: (params = '') => apiRequest(`/notifications${params ? `?${params}` : ''}`),
  markAsRead: (id) => apiRequest(`/notifications/${id}/read`, { method: 'PUT' }),
  markAllAsRead: () => apiRequest('/notifications/read-all', { method: 'PUT' }),
  send: (data) => apiRequest('/notifications/send', { method: 'POST', body: JSON.stringify(data) }),
};

export default apiRequest;
