const AUTH_API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:9000/api/auth';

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

function readStoredAccessToken() {
    try {
        const raw = sessionStorage.getItem('authUser') || localStorage.getItem('authUser');
        return raw ? JSON.parse(raw)?.accessToken || null : null;
    }
    catch {
        return null;
    }
}

export async function resendVerificationEmail(email) {
    const accessToken = readStoredAccessToken();
    const endpoint = accessToken
        ? `${AUTH_API_BASE}/resend-verification`
        : `${AUTH_API_BASE}/resend-verification-public`;
    const headers = { 'Content-Type': 'application/json' };
    if (accessToken) {
        headers.Authorization = `Bearer ${accessToken}`;
    }

    const res = await fetch(endpoint, {
        method: 'POST',
        headers,
        credentials: 'include',
        body: accessToken ? JSON.stringify({}) : JSON.stringify({ email: email?.trim() || '' }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.message || 'Unable to resend verification email.');
    }
    return data;
}

export async function logoutUser() {
    try {
        const accessToken = readStoredAccessToken();
        const headers = { 'Content-Type': 'application/json' };
        if (accessToken) {
            headers.Authorization = `Bearer ${accessToken}`;
        }

        await fetch(`${AUTH_API_BASE}/logout`, {
            method: 'POST',
            headers,
            body: JSON.stringify({}),
            credentials: 'include',
        });
    }
    catch {
        // Clear local session even if server logout fails
    }
}
