import type { UserRole } from '../types/api';

const AUTH_API_BASE =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:9001/api/auth';

const AUTH_ORIGIN = AUTH_API_BASE.replace(/\/api\/auth\/?$/, '');

export interface BackendUserProfile {
  id: number;
  username: string;
  email: string;
  phone?: string | null;
  primaryRole: UserRole;
  roles: UserRole[];
  emailVerified: boolean;
  oauthProvider: string;
  needsRoleSelection: boolean;
  accountStatus: string;
  biometricEnrolled: boolean;
}

export async function fetchCurrentUser(): Promise<BackendUserProfile> {
  const res = await fetch(`${AUTH_API_BASE}/me`, {
    method: 'GET',
    credentials: 'include',
  });
  const data = (await res.json().catch(() => ({}))) as BackendUserProfile & {
    message?: string;
  };
  if (!res.ok) {
    throw new Error(data.message || 'Not authenticated');
  }
  return data;
}

export async function fetchGoogleOAuthStatus(): Promise<{
  googleConfigured: boolean;
  authorizationPath: string;
  reachable: boolean;
}> {
  try {
    const res = await fetch(`${AUTH_API_BASE}/oauth2/status`, {
      method: 'GET',
      credentials: 'include',
    });
    if (!res.ok) {
      return {
        googleConfigured: false,
        authorizationPath: '/oauth2/authorization/google',
        reachable: true,
      };
    }
    const data = (await res.json()) as {
      googleConfigured: boolean;
      authorizationPath: string;
    };
    return { ...data, reachable: true };
  } catch {
    return {
      googleConfigured: false,
      authorizationPath: '/oauth2/authorization/google',
      reachable: false,
    };
  }
}

export function getGoogleAuthorizationUrl(authorizationPath = '/oauth2/authorization/google'): string {
  return `${AUTH_ORIGIN}${authorizationPath}`;
}

export async function completeOAuthRoleSelection(role: 'CUSTOMER' | 'AGENT') {
  const res = await fetch(`${AUTH_API_BASE}/oauth2/complete-role`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { message?: string }).message || 'Unable to set account role.');
  }
  return data as { user: BackendUserProfile };
}

export async function linkGoogleAccount(linkToken: string, password: string) {
  const res = await fetch(`${AUTH_API_BASE}/oauth2/link-account`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ linkToken, password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { message?: string }).message || 'Unable to link Google account.');
  }
  return data as { user: BackendUserProfile };
}

export async function verifyEmailToken(token: string): Promise<{ message: string }> {
  const res = await fetch(`${AUTH_API_BASE}/verify-email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token }),
  });
  const data = (await res.json().catch(() => ({}))) as { message?: string };
  if (!res.ok) {
    throw new Error(data.message || 'Email verification failed.');
  }
  return { message: data.message || 'Email verified successfully.' };
}
