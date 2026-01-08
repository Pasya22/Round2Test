import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

// Create axios instance with better config
const api = axios.create({
    baseURL: API_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add response interceptor for better error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token')
            window.location.reload()
        }
        return Promise.reject(error)
    }
)

export interface AuthResponse {
    user: {
        id: string;
        username: string;
    };
    access_token: string;
}

export const authService = {
    async login(username: string, password: string): Promise<AuthResponse> {
        try {
            const response = await api.post('/auth/login', { username, password })
            return response.data
        } catch (error: any) {
            const message = error.response?.data?.message || error.message || 'Login failed'
            throw new Error(message)
        }
    },

    async register(username: string, password: string): Promise<AuthResponse> {
        try {
            const response = await api.post('/auth/register', { username, password })
            return response.data
        } catch (error: any) {
            const message = error.response?.data?.message || error.message || 'Registration failed'
            throw new Error(message)
        }
    },

    async getProfile() {
        try {
            const token = localStorage.getItem('token')
            if (!token) {
                throw new Error('No token found')
            }

            const response = await api.get('/auth/profile', {
                headers: { Authorization: `Bearer ${token}` }
            })
            return response.data
        } catch (error: any) {
            // Clear invalid token
            localStorage.removeItem('token')
            throw error
        }
    }
}