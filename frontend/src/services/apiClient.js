import axios from 'axios';

export const GATEWAY_BASE_URL = import.meta.env.VITE_GATEWAY_URL || 'http://localhost:9000/api';

export const GATEWAY_ORIGIN = GATEWAY_BASE_URL.replace(/\/api\/?$/, '');

export const SESSION_MAX_AGE_MS = 3 * 60 * 60 * 1000;

const STORAGE_KEY = 'authUser';

export function isLoginSessionExpired(sessionObj) {
    if (!sessionObj || typeof sessionObj.loginAt !== 'number') {
        return false;
    }
    return Date.now() - sessionObj.loginAt >= SESSION_MAX_AGE_MS;
}

export const apiClient = axios.create({
    baseURL: GATEWAY_BASE_URL,
    withCredentials: true,
    timeout: 15000,
    headers: {
        'Content-Type': 'application/json',
    },
});

export function updateStoredAccessToken(accessToken, userProfile) {
    if (!accessToken)
        return null;
    try {
        const inSession = sessionStorage.getItem(STORAGE_KEY);
        const inLocal = localStorage.getItem(STORAGE_KEY);
        const base = JSON.parse(inSession || inLocal || '{}');
        const nextUser = {
            username: userProfile?.username || base.username || userProfile?.email || base.email,
            email: userProfile?.email || base.email,
            role: userProfile?.primaryRole || userProfile?.role || base.role || 'CUSTOMER',
            accessToken,
            biometricEnrolled: userProfile?.biometricEnrolled ?? base.biometricEnrolled,
            emailVerified: userProfile?.emailVerified ?? base.emailVerified,
            loginAt: typeof base.loginAt === 'number' ? base.loginAt : Date.now(),
        };
        const serialized = JSON.stringify(nextUser);
        if (inSession || !inLocal) {
            sessionStorage.setItem(STORAGE_KEY, serialized);
        }
        if (inLocal) {
            localStorage.setItem(STORAGE_KEY, serialized);
        }
        window.dispatchEvent(new CustomEvent('estatehub:session-updated', { detail: nextUser }));
        return nextUser;
    }
    catch {
        return null;
    }
}

export function clearStoredSession(reason = 'manual') {
    sessionStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new CustomEvent('estatehub:session-expired', { detail: { reason } }));
}

let refreshPromise = null;

export async function refreshAccessToken() {
    try {
        const raw = sessionStorage.getItem(STORAGE_KEY) || localStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (isLoginSessionExpired(parsed)) {
                clearStoredSession('timeout');
                return null;
            }
        }
    }
    catch {
        // Ignore storage parse error
    }

    if (!refreshPromise) {
        refreshPromise = axios
            .post(`${GATEWAY_BASE_URL}/auth/refresh`, {}, {
                withCredentials: true,
                timeout: 10000,
                headers: { 'Content-Type': 'application/json' },
            })
            .then((res) => {
            const token = res.data?.accessToken;
            if (!token) {
                clearStoredSession();
                return null;
            }
            updateStoredAccessToken(token, res.data?.user);
            return token;
        })
            .catch(() => {
            clearStoredSession();
            return null;
        })
            .finally(() => {
            refreshPromise = null;
        });
    }
    return refreshPromise;
}

apiClient.interceptors.request.use((config) => {
    try {
        const raw = sessionStorage.getItem(STORAGE_KEY) || localStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (isLoginSessionExpired(parsed)) {
                clearStoredSession('timeout');
                return config;
            }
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

apiClient.interceptors.response.use((response) => response, async (error) => {
    const originalConfig = error?.config;
    const status = error?.response?.status;
    const url = originalConfig?.url || '';

    const isAuthCall =
        url.includes('/auth/login') ||
        url.includes('/auth/register') ||
        url.includes('/auth/refresh');

    if (status === 401 && originalConfig && !originalConfig._retry && !isAuthCall) {
        originalConfig._retry = true;
        const nextToken = await refreshAccessToken();
        if (nextToken) {
            originalConfig.headers = originalConfig.headers || {};
            originalConfig.headers.Authorization = `Bearer ${nextToken}`;
            return apiClient(originalConfig);
        }
    }
    return Promise.reject(error);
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
