import axios from 'axios'

const api = axios.create({
    baseURL: 'http://phone-server.test/api',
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
    // If it's null or empty, return empty string
    if (!imagePath) return '';
    // Otherwise, construct the full URL
    return `http://phone-server.test/storage/${imagePath}`;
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
        if (error.response?.status === 401) {
            localStorage.removeItem('token')
            localStorage.removeItem('user')
            window.location.href = '/login'
        }
        return Promise.reject(error)
    }
)

export default api
