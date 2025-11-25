import axios from 'axios'

// Centralized Axios instance for the frontend
// Base URL can be overridden via Vite env (VITE_API_BASE_URL),
// otherwise it falls back to relative /api for local dev.
const apiBaseURL = import.meta.env.VITE_API_BASE_URL || '/api'

const apiClient = axios.create({
  baseURL: apiBaseURL,
  headers: {
    'X-Requested-With': 'XMLHttpRequest',
  },
})

export default apiClient
