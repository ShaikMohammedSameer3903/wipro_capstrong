import { useCallback, useState } from 'react';
import { AuthContext } from './authContextObject';

const STORAGE_KEY = 'authUser';

function readStoredUser() {
    try {
        const raw = sessionStorage.getItem(STORAGE_KEY) || localStorage.getItem(STORAGE_KEY);
        if (!raw)
            return null;
        const parsed = JSON.parse(raw);
        if (!parsed.email)
            return null;
        return {
            username: parsed.username || parsed.email,
            email: parsed.email,
            role: parsed.role || 'CUSTOMER',
            accessToken: parsed.accessToken,
            biometricEnrolled: parsed.biometricEnrolled,
        };
    }
    catch {
        return null;
    }
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(readStoredUser);

    const setSessionUser = useCallback((nextUser, remember = false) => {
        setUser(nextUser);
        if (!nextUser) {
            sessionStorage.removeItem(STORAGE_KEY);
            localStorage.removeItem(STORAGE_KEY);
            return;
        }
        const serialized = JSON.stringify(nextUser);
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

    return (<AuthContext.Provider value={{ user, setSessionUser, clearSession }}>
      {children}
    </AuthContext.Provider>);
}
