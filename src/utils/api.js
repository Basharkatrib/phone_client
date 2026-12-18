import axios from 'axios'

// عنوان الـ API: يُقرأ من متغير البيئة، وإلا يستعمل العنوان المحلي القديم
const API_URL = import.meta.env.VITE_API_URL || 'http://phone2-server.test'

const api = axios.create({
    baseURL: `${API_URL}/api`,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    }
})

// Helper function to get full image URL
export const getImageUrl = (imagePath) => {
    if (!imagePath) return '';
    // If it's already a full URL, return it as-is
    if (imagePath.startsWith('http')) return imagePath;
    // Otherwise, construct the full URL
    return `${API_URL}/storage/${imagePath}`;
}

// Add interceptor to include token in requests
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token')
        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }
        return config
    },
    (error) => {
        return Promise.reject(error)
    }
)

// Add interceptor to handle token expiration
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (
            error.response?.status === 401 &&
            window.location.pathname !== '/login'
        ) {
            localStorage.removeItem('token')
            localStorage.removeItem('user')
            window.location.href = '/login'
        }
        return Promise.reject(error)
    }
)

export default api