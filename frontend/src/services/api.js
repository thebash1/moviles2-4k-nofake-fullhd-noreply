import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
})

api.interceptors.request.use((config) => {
  if (!navigator.onLine && config.method && config.method.toLowerCase() !== 'get') {
    return Promise.reject({
      response: {
        status: 503,
        data: {
          error: 'Modo sin conexión: no es posible guardar ni modificar datos en el servidor mientras estés desconectado.',
          message: 'Modo sin conexión: no es posible guardar ni modificar datos en el servidor mientras estés desconectado.',
        },
      },
    })
  }
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && !err.config?.url?.includes('/auth/login')) {
      localStorage.removeItem('token')
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }
    return Promise.reject(err)
  }
)

export default api
