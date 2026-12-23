import axios from 'axios';

export const GATEWAY_BASE_URL = import.meta.env.VITE_GATEWAY_URL || 'http://localhost:9000/api';

export const GATEWAY_ORIGIN = GATEWAY_BASE_URL.replace(/\/api\/?$/, '');

export const apiClient = axios.create({
    baseURL: GATEWAY_BASE_URL,
    withCredentials: true,
    timeout: 15000,
    headers: {
        'Content-Type': 'application/json',
    },
});

apiClient.interceptors.request.use((config) => {
    try {
        const raw = sessionStorage.getItem('authUser') || localStorage.getItem('authUser');
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed.accessToken) {
                config.headers.Authorization = `Bearer ${parsed.accessToken}`;
            }
        }
    }
    catch {
        // Ignore storage parse error
    }
    return config;
});

export function extractApiErrorMessage(error, fallback = 'Unable to connect to the server. Please try again.') {
    if (axios.isAxiosError(error)) {
        const data = error.response?.data;
        if (data?.message) {
            return data.message;
        }
        if (error.message) {
            return error.message;
        }
    }
    return fallback;
}
