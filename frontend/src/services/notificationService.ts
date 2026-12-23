import { apiClient, GATEWAY_ORIGIN } from './apiClient';

export interface NotificationItem {
  id: number;
  recipientUserId: number;
  recipientEmail: string | null;
  recipientRole: string | null;
  category: string;
  title: string;
  message: string;
  referenceType: string | null;
  referenceId: number | null;
  actionUrl: string | null;
  read: boolean;
  emailSent: boolean;
  createdAt: string;
  readAt: string | null;
}

export async function getMyNotifications(
  unreadOnly = false
): Promise<NotificationItem[]> {
  const { data } = await apiClient.get<NotificationItem[]>('/notifications/my', {
    params: { unreadOnly },
  });
  return data;
}

export async function getUnreadNotificationCount(): Promise<number> {
  const { data } = await apiClient.get<{ unreadCount: number }>(
    '/notifications/my/unread-count'
  );
  return data.unreadCount;
}

export async function markNotificationRead(id: number): Promise<NotificationItem> {
  const { data } = await apiClient.put<NotificationItem>(
    `/notifications/${id}/read`
  );
  return data;
}

export async function markAllNotificationsRead(): Promise<void> {
  await apiClient.put('/notifications/read-all');
}

export function buildNotificationWebSocketUrl(token: string): string {
  const wsOrigin = GATEWAY_ORIGIN.replace(/^http/i, 'ws');
  return `${wsOrigin}/ws/notifications?token=${encodeURIComponent(token)}`;
}
