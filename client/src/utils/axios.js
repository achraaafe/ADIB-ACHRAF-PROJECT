import axios from 'axios'
import { useAuthStore } from '../store/auth.store'

// Create axios instance
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  timeout: 10000
})

// Add request interceptor to include token
api.interceptors.request.use(
  (config) => {
    // Try to get token from Zustand store first
    const token = useAuthStore.getState().token
    
    // If not in store, try localStorage
    const localStorageToken = localStorage.getItem('token')
    
    // Use whichever token is available
    const finalToken = token || localStorageToken
    
    console.log('API Request:', config.url, 'Token exists:', !!finalToken)
    
    if (finalToken) {
      config.headers.Authorization = `Bearer ${finalToken}`
    }
    
    return config
  },
  (error) => {
    console.error('API Request Error:', error)
    return Promise.reject(error)
  }
)

// Add response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.config.url, response.status)
    return response
  },
  (error) => {
    console.error('API Response Error:', error.config?.url, error.response?.status)
    if (error.response?.status === 401) {
      console.error('401 Unauthorized - Token invalid or missing')
      // Token expired or invalid, clear auth
      useAuthStore.getState().logout()
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api
