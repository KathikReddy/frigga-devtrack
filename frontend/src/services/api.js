import axios from 'axios'

let accessToken = null

if (typeof window !== 'undefined') {
  try {
    window.localStorage.removeItem('devtrack_token')
  } catch (error) {
    if (error.name !== 'SecurityError') throw error
  }
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      accessToken = null
      window.dispatchEvent(new Event('devtrack:unauthorized'))
    }
    return Promise.reject(error)
  },
)

export function getApiError(error) {
  if (error.response?.data?.error?.message) return error.response.data.error.message
  if (error.code === 'ECONNABORTED') return 'The server took too long to respond. Try again.'
  if (!error.response) return 'Cannot reach the DevTrack API. Check that the backend is running.'
  return 'Something went wrong. Please try again.'
}

export const authApi = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (details) => api.post('/auth/register', details),
  me: () => api.get('/auth/me'),
}

export const projectApi = {
  list: (params) => api.get('/projects', { params }),
  get: (id) => api.get(`/projects/${id}`),
  create: (data) => api.post('/projects', data),
  update: (id, data) => api.patch(`/projects/${id}`, data),
  remove: (id) => api.delete(`/projects/${id}`),
}

export const issueApi = {
  list: (params) => api.get('/issues', { params }),
  get: (id) => api.get(`/issues/${id}`),
  create: (data) => api.post('/issues', data),
  update: (id, data) => api.patch(`/issues/${id}`, data),
  remove: (id) => api.delete(`/issues/${id}`),
}

export const dashboardApi = {
  get: () => api.get('/dashboard'),
  activity: (params) => api.get('/dashboard/activity', { params }),
}

export function setAccessToken(token) {
  accessToken = token || null
}

export function clearAccessToken() {
  accessToken = null
}

export function hasAccessToken() {
  return Boolean(accessToken)
}
