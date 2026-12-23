import { useCallback, useEffect, useState } from 'react';
import { AuthContext } from './authContextObject';
import {
    SESSION_MAX_AGE_MS,
    clearStoredSession,
    isLoginSessionExpired,
    refreshAccessToken,
} from '../services/apiClient';
import { logoutUser } from '../services/authService';

const STORAGE_KEY = 'authUser';

function isRealJwtExpired(token) {
    if (!token || typeof token !== 'string')
        return false;
    const parts = token.split('.');
    if (parts.length !== 3)
        return false;
    try {
        const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
        const payload = JSON.parse(atob(base64));
        if (typeof payload.exp !== 'number')
            return false;
        return Date.now() >= (payload.exp - 15) * 1000;
    }
    catch {
        return false;
    }
}

function readStoredUser() {
    try {
        const raw = sessionStorage.getItem(STORAGE_KEY) || localStorage.getItem(STORAGE_KEY);
        if (!raw)
            return null;
        const parsed = JSON.parse(raw);
        if (!parsed.email)
            return null;
        if (isLoginSessionExpired(parsed)) {
            sessionStorage.removeItem(STORAGE_KEY);
            localStorage.removeItem(STORAGE_KEY);
            return null;
        }
        return {
            username: parsed.username || parsed.email,
            email: parsed.email,
            role: parsed.role || 'CUSTOMER',
            accessToken: parsed.accessToken,
            biometricEnrolled: parsed.biometricEnrolled,
            emailVerified: parsed.emailVerified,
            loginAt: parsed.loginAt,
        };
    }
    catch {
        return null;
    }
}

function readValidInitialUser() {
    const stored = readStoredUser();
    if (!stored || !stored.accessToken || isRealJwtExpired(stored.accessToken)) {
        return null;
    }
    return stored;
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(readValidInitialUser);

    useEffect(() => {
        const onUpdated = (e) => {
            if (e?.detail?.email) {
                if (isLoginSessionExpired(e.detail)) {
                    setUser(null);
                }
                else {
                    setUser(e.detail);
                }
            }
            else {
                setUser(readStoredUser());
            }
        };
        const onExpired = () => {
            setUser(null);
        };
        window.addEventListener('estatehub:session-updated', onUpdated);
        window.addEventListener('estatehub:session-expired', onExpired);

        // If storage had a user without a valid accessToken, refresh before rendering authenticated calls
        const stored = readStoredUser();
        if (stored && (!stored.accessToken || isRealJwtExpired(stored.accessToken))) {
            refreshAccessToken();
        }

        return () => {
            window.removeEventListener('estatehub:session-updated', onUpdated);
            window.removeEventListener('estatehub:session-expired', onExpired);
        };
    }, []);

    const setSessionUser = useCallback((nextUser, remember = false) => {
        if (!nextUser) {
            setUser(null);
            sessionStorage.removeItem(STORAGE_KEY);
            localStorage.removeItem(STORAGE_KEY);
            return;
        }
        const normalizedUser = {
            ...nextUser,
            loginAt: typeof nextUser.loginAt === 'number' ? nextUser.loginAt : Date.now(),
        };
        setUser(normalizedUser);
        const serialized = JSON.stringify(normalizedUser);
        sessionStorage.setItem(STORAGE_KEY, serialized);
        if (remember) {
            localStorage.setItem(STORAGE_KEY, serialized);
        }
        else {
            localStorage.removeItem(STORAGE_KEY);
        }
    }, []);

    const clearSession = useCallback(() => {
        setUser(null);
        sessionStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(STORAGE_KEY);
    }, []);

    // Enforce fixed 3-hour session timeout measured strictly from login time
    useEffect(() => {
        if (!user || typeof user.loginAt !== 'number')
            return;

        let loggedOut = false;
        const performAutoLogout = async () => {
            if (loggedOut)
                return;
            loggedOut = true;
            await logoutUser();
            clearStoredSession('timeout');
        };

        const remainingMs = SESSION_MAX_AGE_MS - (Date.now() - user.loginAt);
        if (remainingMs <= 0) {
            void performAutoLogout();
            return;
        }

        const timerId = window.setTimeout(() => {
            void performAutoLogout();
        }, remainingMs);

        const handleCheck = () => {
            if (Date.now() - user.loginAt >= SESSION_MAX_AGE_MS) {
                void performAutoLogout();
            }
        };
        window.addEventListener('focus', handleCheck);
        document.addEventListener('visibilitychange', handleCheck);

        return () => {
            window.clearTimeout(timerId);
            window.removeEventListener('focus', handleCheck);
            document.removeEventListener('visibilitychange', handleCheck);
        };
    }, [user]);

    return (<AuthContext.Provider value={{ user, setSessionUser, clearSession }}>
      {children}
    </AuthContext.Provider>);
}
