import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, Save, ShieldCheck } from 'lucide-react';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { Skeleton } from '../../components/common/Skeleton';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { ADMIN_NAV_ITEMS } from '../../components/layout/dashboardNav';
import { useToast } from '../../hooks/useToast';
import { extractApiErrorMessage } from '../../services/apiClient';
import {
  getAdminPropertyAnalytics,
  getSystemSettings,
  listAdminAuditLogs,
  listAdminEnquiries,
  listAdminNotifications,
  listAdminVisits,
  updateSystemSettings,
  type SystemSettings,
} from '../../services/adminService';

export function AdminEnquiriesPage() {
  const [statusFilter, setStatusFilter] = useState('ALL');
  const { data: enquiries, isLoading } = useQuery({
    queryKey: ['admin-enquiries'],
    queryFn: listAdminEnquiries,
  });

  const filtered = (enquiries ?? []).filter(
    (e) => statusFilter === 'ALL' || e.status === statusFilter
  );

  return (
    <DashboardLayout
      title="Admin Control Center"
      subtitle="Platform Enquiry Monitor"
      navItems={ADMIN_NAV_ITEMS}
    >
      <div className="rounded-2xl border border-[#e3e8f0] bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-[#0e1a2b]">
              Enquiry Management
            </h1>
            <p className="mt-1 text-sm text-[#64748b]">
              Monitor all customer-to-agent property enquiries and response statuses.
            </p>
          </div>
          <Select
            label="Filter Status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: 'ALL', label: 'All Enquiries' },
              { value: 'NEW', label: 'New' },
              { value: 'CONTACTED', label: 'Contacted' },
              { value: 'IN_PROGRESS', label: 'In Progress' },
              { value: 'CLOSED', label: 'Closed' },
            ]}
          />
        </div>

        {isLoading ? (
          <Skeleton className="h-48 w-full" />
        ) : filtered.length === 0 ? (
          <p className="rounded-xl bg-[#f6f8fc] p-8 text-center text-sm text-[#64748b]">
            No enquiries match the selected filter.
          </p>
        ) : (
          <div className="space-y-3">
            {filtered.map((enq) => (
              <div
                key={enq.id}
                className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-4 space-y-1.5 text-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-[#0e1a2b]">
                    {enq.propertyCode} — {enq.propertyTitle}
                  </span>
                  <Badge variant={enq.status === 'NEW' ? 'warning' : 'emerald'}>
                    {enq.status}
                  </Badge>
                </div>
                <p className="text-xs text-[#475569]">
                  Customer: {enq.customerName} ({enq.customerEmail}) → Agent: {enq.agentName}
                </p>
                <p className="text-xs text-[#334155]">{enq.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export function AdminVisitsPage() {
  const [statusFilter, setStatusFilter] = useState('ALL');
  const { data: visits, isLoading } = useQuery({
    queryKey: ['admin-visits'],
    queryFn: listAdminVisits,
  });

  const filtered = (visits ?? []).filter(
    (v) => statusFilter === 'ALL' || v.status === statusFilter
  );

  return (
    <DashboardLayout
      title="Admin Control Center"
      subtitle="Site Visit Appointments Monitor"
      navItems={ADMIN_NAV_ITEMS}
    >
      <div className="rounded-2xl border border-[#e3e8f0] bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-[#0e1a2b]">
              Visit Management
            </h1>
            <p className="mt-1 text-sm text-[#64748b]">
              Track every site visit booking, agent confirmation, reschedule, and cancellation.
            </p>
          </div>
          <Select
            label="Filter Status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: 'ALL', label: 'All Visits' },
              { value: 'REQUESTED', label: 'Requested' },
              { value: 'CONFIRMED', label: 'Confirmed' },
              { value: 'RESCHEDULED', label: 'Rescheduled' },
              { value: 'COMPLETED', label: 'Completed' },
              { value: 'CANCELLED', label: 'Cancelled' },
              { value: 'REJECTED', label: 'Rejected' },
            ]}
          />
        </div>

        {isLoading ? (
          <Skeleton className="h-48 w-full" />
        ) : filtered.length === 0 ? (
          <p className="rounded-xl bg-[#f6f8fc] p-8 text-center text-sm text-[#64748b]">
            No site visit records match the filter.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#e3e8f0] text-xs uppercase text-[#64748b]">
                <tr>
                  <th className="py-3 pr-4">Property</th>
                  <th className="py-3 pr-4">Customer</th>
                  <th className="py-3 pr-4">Agent</th>
                  <th className="py-3 pr-4">Schedule</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((v) => (
                  <tr key={v.id}>
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-[#0e1a2b]">{v.propertyCode}</p>
                      <p className="text-xs text-[#64748b]">{v.propertyLocality || v.propertyCity}</p>
                    </td>
                    <td className="py-3 pr-4 text-xs text-[#334155]">
                      {v.customerName} ({v.customerEmail})
                    </td>
                    <td className="py-3 pr-4 text-xs text-[#334155]">{v.agentName}</td>
                    <td className="py-3 pr-4 text-xs font-medium text-[#0e1a2b]">
                      {v.visitDate} • {v.slotStart.slice(0, 5)}–{v.slotEnd.slice(0, 5)}
                    </td>
                    <td className="py-3">
                      <Badge
                        variant={
                          v.status === 'CONFIRMED' || v.status === 'COMPLETED'
                            ? 'emerald'
                            : v.status === 'CANCELLED' || v.status === 'REJECTED'
                              ? 'danger'
                              : 'warning'
                        }
                      >
                        {v.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export function AdminReportsPage() {
  const { data: analytics } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: getAdminPropertyAnalytics,
  });
  const { data: enquiries } = useQuery({
    queryKey: ['admin-enquiries'],
    queryFn: listAdminEnquiries,
  });
  const { data: visits } = useQuery({
    queryKey: ['admin-visits'],
    queryFn: listAdminVisits,
  });

  function downloadCsvReport() {
    const rows = [
      ['Metric', 'Value'],
      ['Total Properties', String(analytics?.totalProperties ?? 0)],
      ['Active Listings', String(analytics?.activeCount ?? 0)],
      ['Pending Approvals', String(analytics?.pendingApprovalCount ?? 0)],
      ['Total Enquiries', String(enquiries?.length ?? 0)],
      ['Total Site Visits', String(visits?.length ?? 0)],
      ...Object.entries(analytics?.byLocality ?? {}).map(([k, v]) => [
        `Locality: ${k}`,
        String(v),
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `estatehub-platform-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <DashboardLayout
      title="Admin Control Center"
      subtitle="Platform Insights & Exports"
      navItems={ADMIN_NAV_ITEMS}
    >
      <div className="rounded-2xl border border-[#e3e8f0] bg-white p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-[#0e1a2b]">
              Reports & Analytics
            </h1>
            <p className="mt-1 text-sm text-[#64748b]">
              Regional inventory mix, transaction types, and engagement conversion summary.
            </p>
          </div>
          <Button variant="accent" onClick={downloadCsvReport}>
            <Download className="h-4 w-4" />
            Export CSV Report
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-4 space-y-2">
            <h2 className="font-[Plus_Jakarta_Sans] text-sm font-bold text-[#0e1a2b]">
              Inventory by Vijayawada Locality
            </h2>
            {Object.entries(analytics?.byLocality ?? {}).map(([loc, count]) => (
              <div key={loc} className="flex justify-between text-xs text-[#334155]">
                <span>{loc}</span>
                <span className="font-bold text-[#0e1a2b]">{count}</span>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-4 space-y-2">
            <h2 className="font-[Plus_Jakarta_Sans] text-sm font-bold text-[#0e1a2b]">
              Transaction Type Breakdown
            </h2>
            {Object.entries(analytics?.byTransaction ?? {}).map(([tx, count]) => (
              <div key={tx} className="flex justify-between text-xs text-[#334155]">
                <span>{tx}</span>
                <span className="font-bold text-[#0f8b6d]">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export function AdminAuditLogsPage() {
  const { data: logs, isLoading } = useQuery({
    queryKey: ['admin-audit-logs'],
    queryFn: listAdminAuditLogs,
  });
  const { data: notifications } = useQuery({
    queryKey: ['admin-notifications'],
    queryFn: listAdminNotifications,
  });

  return (
    <DashboardLayout
      title="Admin Control Center"
      subtitle="Security & Administrative Audit Trail"
      navItems={ADMIN_NAV_ITEMS}
    >
      <div className="rounded-2xl border border-[#e3e8f0] bg-white p-6 space-y-6">
        <div>
          <h1 className="font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-[#0e1a2b]">
            Audit Logs & Security Events
          </h1>
          <p className="mt-1 text-sm text-[#64748b]">
            Immutable trail of logins, failures, suspensions, settings changes, and alerts.
          </p>
        </div>

        {isLoading ? (
          <Skeleton className="h-48 w-full" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#e3e8f0] uppercase text-[#64748b]">
                <tr>
                  <th className="py-2.5 pr-4">Timestamp</th>
                  <th className="py-2.5 pr-4">Event</th>
                  <th className="py-2.5 pr-4">Actor / Email</th>
                  <th className="py-2.5 pr-4">Risk</th>
                  <th className="py-2.5">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(logs ?? []).map((entry) => (
                  <tr key={entry.id}>
                    <td className="py-2.5 pr-4 text-[#64748b]">
                      {new Date(entry.createdAt).toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 pr-4 font-semibold text-[#0e1a2b]">
                      {entry.eventType}
                    </td>
                    <td className="py-2.5 pr-4 text-[#334155]">
                      {entry.email || 'system'}
                    </td>
                    <td className="py-2.5 pr-4">
                      <Badge
                        variant={
                          entry.riskLevel === 'HIGH'
                            ? 'danger'
                            : entry.riskLevel === 'MEDIUM'
                              ? 'warning'
                              : 'neutral'
                        }
                      >
                        {entry.riskLevel}
                      </Badge>
                    </td>
                    <td className="py-2.5 text-[#475569]">{entry.details || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="border-t border-[#e3e8f0] pt-5 space-y-3">
          <h2 className="font-[Plus_Jakarta_Sans] text-base font-bold text-[#0e1a2b]">
            Recent Platform Notifications Dispatched ({notifications?.length ?? 0})
          </h2>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {(notifications ?? []).slice(0, 10).map((n) => (
              <div
                key={n.id}
                className="flex justify-between rounded-lg border border-[#e3e8f0] bg-[#f6f8fc] px-3 py-2 text-xs"
              >
                <span>
                  <strong className="text-[#0e1a2b]">{n.title}</strong> — {n.message}
                </span>
                <span className="text-[#64748b]">{n.category}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export function AdminSettingsPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const { data: loaded, isLoading } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: getSystemSettings,
  });

  const [draft, setDraft] = useState<Omit<SystemSettings, 'updatedAt'> | null>(null);
  const current: Omit<SystemSettings, 'updatedAt'> = draft ?? loaded ?? {
    siteName: 'EstateHub — Real Estate Property Management',
    supportEmail: 'support@estatehub.example.com',
    requirePropertyApproval: true,
    maxImagesPerProperty: 10,
    allowAgentRegistration: true,
    maintenanceMode: false,
  };

  const saveMutation = useMutation({
    mutationFn: () => updateSystemSettings(current),
    onSuccess: (saved) => {
      setDraft(saved);
      queryClient.invalidateQueries({ queryKey: ['admin-settings'] });
      queryClient.invalidateQueries({ queryKey: ['admin-audit-logs'] });
      showToast('System settings saved and logged to audit trail.', 'success');
    },
    onError: (err) => {
      showToast(extractApiErrorMessage(err, 'Unable to save system settings.'), 'error');
    },
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    saveMutation.mutate();
  }

  return (
    <DashboardLayout
      title="Admin Control Center"
      subtitle="Global Platform Configuration"
      navItems={ADMIN_NAV_ITEMS}
    >
      <div className="rounded-2xl border border-[#e3e8f0] bg-white p-6 space-y-5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-[#0f8b6d]" />
          <h1 className="font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-[#0e1a2b]">
            System Settings
          </h1>
        </div>

        {isLoading ? (
          <Skeleton className="h-56 w-full" />
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
            <Input
              label="Platform Display Name"
              value={current.siteName}
              onChange={(e) => setDraft({ ...current, siteName: e.target.value })}
              required
            />
            <Input
              label="Support Contact Email"
              type="email"
              value={current.supportEmail}
              onChange={(e) => setDraft({ ...current, supportEmail: e.target.value })}
              required
            />
            <Input
              label="Maximum Images Per Property"
              type="number"
              min={1}
              max={25}
              value={current.maxImagesPerProperty}
              onChange={(e) =>
                setDraft({
                  ...current,
                  maxImagesPerProperty: Number(e.target.value) || 10,
                })
              }
            />

            <div className="space-y-2 rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-4 text-sm">
              <label className="flex items-center gap-2.5 font-medium text-[#0e1a2b]">
                <input
                  type="checkbox"
                  checked={current.requirePropertyApproval}
                  onChange={(e) =>
                    setDraft({ ...current, requirePropertyApproval: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#0f8b6d]"
                />
                Require Admin approval before new property listings go public
              </label>

              <label className="flex items-center gap-2.5 font-medium text-[#0e1a2b]">
                <input
                  type="checkbox"
                  checked={current.allowAgentRegistration}
                  onChange={(e) =>
                    setDraft({ ...current, allowAgentRegistration: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#0f8b6d]"
                />
                Allow new Agent account registrations
              </label>

              <label className="flex items-center gap-2.5 font-medium text-[#0e1a2b]">
                <input
                  type="checkbox"
                  checked={current.maintenanceMode}
                  onChange={(e) =>
                    setDraft({ ...current, maintenanceMode: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#0f8b6d]"
                />
                Enable maintenance mode banner
              </label>
            </div>

            <Button type="submit" variant="accent" loading={saveMutation.isPending}>
              <Save className="h-4 w-4" />
              Save Settings
            </Button>
          </form>
        )}
      </div>
    </DashboardLayout>
  );
}
