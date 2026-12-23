import { createContext } from 'react';
import type { UserRole } from '../types/api';

export interface AuthSessionUser {
  username: string;
  email: string;
  role: UserRole;
  accessToken?: string;
  biometricEnrolled?: boolean;
}

export interface AuthContextValue {
  user: AuthSessionUser | null;
  setSessionUser: (user: AuthSessionUser | null, remember?: boolean) => void;
  clearSession: () => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);
