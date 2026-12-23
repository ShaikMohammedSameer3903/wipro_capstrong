const AUTH_API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:9001/api/auth';

const AUTH_ORIGIN = AUTH_API_BASE.replace(/\/api\/auth\/?$/, '');

export async function fetchCurrentUser() {
    const res = await fetch(`${AUTH_API_BASE}/me`, {
        method: 'GET',
        credentials: 'include',
    });
    const data = (await res.json().catch(() => ({})));
    if (!res.ok) {
        throw new Error(data.message || 'Not authenticated');
    }
    return data;
}

export async function fetchGoogleOAuthStatus() {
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
        const data = (await res.json());
        return { ...data, reachable: true };
    }
    catch {
        return {
            googleConfigured: false,
            authorizationPath: '/oauth2/authorization/google',
            reachable: false,
        };
    }
}

export function getGoogleAuthorizationUrl(authorizationPath = '/oauth2/authorization/google') {
    return `${AUTH_ORIGIN}${authorizationPath}`;
}

export async function completeOAuthRoleSelection(role) {
    const res = await fetch(`${AUTH_API_BASE}/oauth2/complete-role`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.message || 'Unable to set account role.');
    }
    return data;
}

export async function linkGoogleAccount(linkToken, password) {
    const res = await fetch(`${AUTH_API_BASE}/oauth2/link-account`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ linkToken, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.message || 'Unable to link Google account.');
    }
    return data;
}

export async function verifyEmailToken(token) {
    const res = await fetch(`${AUTH_API_BASE}/verify-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
    });
    const data = (await res.json().catch(() => ({})));
    if (!res.ok) {
        throw new Error(data.message || 'Email verification failed.');
    }
    return { message: data.message || 'Email verified successfully.' };
}
