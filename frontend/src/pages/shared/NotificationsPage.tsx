import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck, ExternalLink, MailCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Skeleton } from '../../components/common/Skeleton';
import {
  DashboardLayout,
  type DashboardNavItem,
} from '../../components/layout/DashboardLayout';
import {
  AGENT_NAV_ITEMS,
  CUSTOMER_NAV_ITEMS,
} from '../../components/layout/dashboardNav';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { extractApiErrorMessage } from '../../services/apiClient';
import {
  buildNotificationWebSocketUrl,
  getMyNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../../services/notificationService';

interface NotificationsPanelProps {
  title: string;
  subtitle: string;
  navItems: DashboardNavItem[];
}

function NotificationsPanel({ title, subtitle, navItems }: NotificationsPanelProps) {
  const [unreadOnly, setUnreadOnly] = useState(false);
  const { user } = useAuth();
  const token = user?.accessToken;
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const { data: notifications, isLoading, isError, error } = useQuery({
    queryKey: ['my-notifications', unreadOnly],
    queryFn: () => getMyNotifications(unreadOnly),
  });

  useEffect(() => {
    if (!token || typeof WebSocket === 'undefined') return;
    let socket: WebSocket | null = null;
    try {
      socket = new WebSocket(buildNotificationWebSocketUrl(token));
      socket.onmessage = () => {
        queryClient.invalidateQueries({ queryKey: ['my-notifications'] });
        queryClient.invalidateQueries({ queryKey: ['unread-notification-count'] });
      };
    } catch {
      // Fallback gracefully when WebSocket server is unavailable in tests/offline
    }
    return () => {
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.close();
      }
    };
  }, [token, queryClient]);

  const markReadMutation = useMutation({
    mutationFn: (id: number) => markNotificationRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unread-notification-count'] });
    },
    onError: (err) => {
      showToast(extractApiErrorMessage(err, 'Unable to update notification.'), 'error');
    },
  });

  const markAllMutation = useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unread-notification-count'] });
      showToast('All notifications marked as read.', 'success');
    },
  });

  return (
    <DashboardLayout title={title} subtitle={subtitle} navItems={navItems}>
      <div className="rounded-2xl border border-[#e3e8f0] bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-[#0e1a2b]">
              Notifications
            </h1>
            <p className="mt-1 text-sm text-[#64748b]">
              Real-time alerts for site visit requests, confirmations, and property updates.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant={unreadOnly ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setUnreadOnly((prev) => !prev)}
            >
              {unreadOnly ? 'Showing Unread Only' : 'Show Unread Only'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              loading={markAllMutation.isPending}
              onClick={() => markAllMutation.mutate()}
            >
              <CheckCheck className="h-4 w-4" />
              Mark All Read
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        ) : isError ? (
          <p className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
            {extractApiErrorMessage(error, 'Unable to load notifications right now.')}
          </p>
        ) : !notifications || notifications.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#e3e8f0] bg-[#f6f8fc] p-10 text-center">
            <Bell className="mx-auto h-8 w-8 text-[#64748b]" />
            <p className="mt-2 font-[Plus_Jakarta_Sans] text-base font-bold text-[#0e1a2b]">
              No notifications yet
            </p>
            <p className="mt-1 text-sm text-[#64748b]">
              {unreadOnly
                ? 'You are all caught up on unread alerts.'
                : 'Updates about site visits and enquiries will appear here automatically.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((item) => (
              <div
                key={item.id}
                className={`rounded-xl border p-4 transition ${
                  item.read
                    ? 'border-[#e3e8f0] bg-white'
                    : 'border-[#0f8b6d]/40 bg-emerald-50/40'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-[Plus_Jakarta_Sans] text-sm font-bold text-[#0e1a2b]">
                        {item.title}
                      </span>
                      <Badge variant={item.read ? 'neutral' : 'emerald'}>
                        {item.category.replace(/_/g, ' ')}
                      </Badge>
                      {item.emailSent && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#0f8b6d]">
                          <MailCheck className="h-3 w-3" /> Email sent
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[#334155]">{item.message}</p>
                    <p className="text-xs text-[#64748b]">
                      {new Date(item.createdAt).toLocaleString('en-IN')}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {item.actionUrl && (
                      <Link
                        to={item.actionUrl}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#e3e8f0] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0e1a2b] hover:bg-slate-50"
                      >
                        View
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    )}
                    {!item.read && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => markReadMutation.mutate(item.id)}
                      >
                        Mark Read
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export function CustomerNotificationsPage() {
  const { user } = useAuth();
  return (
    <NotificationsPanel
      title="Customer Portal"
      subtitle={user?.email || 'Buyer & Tenant Workspace'}
      navItems={CUSTOMER_NAV_ITEMS}
    />
  );
}

export function AgentNotificationsPage() {
  const { user } = useAuth();
  return (
    <NotificationsPanel
      title="Agent Workspace"
      subtitle={user?.email || 'Verified Listing Partner'}
      navItems={AGENT_NAV_ITEMS}
    />
  );
}
