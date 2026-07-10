import axios from 'axios'

const api = axios.create({
    baseURL: 'https://medivault-backend-l8f7.onrender.com',
})

// Automatically attach JWT token to every request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token')
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

export default api
