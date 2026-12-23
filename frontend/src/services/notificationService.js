import { apiClient, GATEWAY_ORIGIN } from './apiClient';

export async function getMyNotifications(unreadOnly = false) {
    const { data } = await apiClient.get('/notifications/my', {
        params: { unreadOnly },
    });
    return data;
}

export async function getUnreadNotificationCount() {
    const { data } = await apiClient.get('/notifications/my/unread-count');
    return data.unreadCount;
}

export async function markNotificationRead(id) {
    const { data } = await apiClient.put(`/notifications/${id}/read`);
    return data;
}

export async function markAllNotificationsRead() {
    await apiClient.put('/notifications/read-all');
}

export function buildNotificationWebSocketUrl(token) {
    const wsOrigin = GATEWAY_ORIGIN.replace(/^http/i, 'ws');
    return `${wsOrigin}/ws/notifications?token=${encodeURIComponent(token)}`;
}
