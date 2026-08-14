import api from './api';

export const authService = {
    login: async (credentials) => {
        try {
            const response = await api.post('/auth/login', credentials);

            if (response.data.token) {
                localStorage.setItem('jwt_token', response.data.token);
                localStorage.setItem('user_role', response.data.role);
            }

            return response.data;
        } catch (error) {
            const message = error.response?.data?.error || error.response?.data?.message || error.message || 'Login failed';
            throw new Error(message);
        }
    },

    register: async (userData) => {
        try {
            const response = await api.post('/users', userData);
            return response.data;
        } catch (error) {
            const message = error.response?.data?.error || error.response?.data?.message || error.message || 'Registration failed';
            throw new Error(message);
        }
    },

    logout: () => {
        localStorage.removeItem('jwt_token');
        localStorage.removeItem('user_role');
    },

    getCurrentRole: () => {
        return localStorage.getItem('user_role');
    }
};