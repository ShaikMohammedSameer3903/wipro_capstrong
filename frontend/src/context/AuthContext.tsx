import { useCallback, useState, type ReactNode } from 'react';
import { AuthContext, type AuthSessionUser } from './authContextObject';

const STORAGE_KEY = 'authUser';

function readStoredUser(): AuthSessionUser | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY) || localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthSessionUser>;
    if (!parsed.email) return null;
    return {
      username: parsed.username || parsed.email,
      email: parsed.email,
      role: parsed.role || 'CUSTOMER',
      accessToken: parsed.accessToken,
      biometricEnrolled: parsed.biometricEnrolled,
    };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthSessionUser | null>(readStoredUser);

  const setSessionUser = useCallback((nextUser: AuthSessionUser | null, remember = false) => {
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
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const clearSession = useCallback(() => {
    setUser(null);
    sessionStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return (
    <AuthContext.Provider value={{ user, setSessionUser, clearSession }}>
      {children}
    </AuthContext.Provider>
  );
}
