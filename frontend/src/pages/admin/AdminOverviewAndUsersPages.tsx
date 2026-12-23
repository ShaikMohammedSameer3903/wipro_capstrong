import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Building2,
  CalendarCheck,
  CheckCircle2,
  MessageSquare,
  ShieldAlert,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { Skeleton } from '../../components/common/Skeleton';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { ADMIN_NAV_ITEMS } from '../../components/layout/dashboardNav';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { extractApiErrorMessage } from '../../services/apiClient';
import {
  getAdminPropertyAnalytics,
  listAdminAgents,
  listAdminEnquiries,
  listAdminUsers,
  listAdminVisits,
  listPendingProperties,
  updateAdminAgentStatus,
  updateAdminUserStatus,
  verifyAdminAgent,
} from '../../services/adminService';

function BarBreakdown({
  title,
  entries,
  colorClass,
}: {
  title: string;
  entries: [string, number][];
  colorClass: string;
}) {
  const maxVal = Math.max(1, ...entries.map(([, val]) => val));
  return (
    <div className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-4 space-y-3">
      <h3 className="font-[Plus_Jakarta_Sans] text-sm font-bold text-[#0e1a2b]">{title}</h3>
      {entries.length === 0 ? (
        <p className="text-xs text-[#64748b]">No data available yet.</p>
      ) : (
        <div className="space-y-2.5">
          {entries.map(([label, count]) => (
            <div key={label} className="space-y-1">
              <div className="flex justify-between text-xs font-medium text-[#334155]">
                <span>{label.replace(/_/g, ' ')}</span>
                <span className="font-semibold text-[#0e1a2b]">{count}</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className={`h-full rounded-full ${colorClass}`}
                  style={{ width: `${Math.round((count / maxVal) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminOverviewPage() {
  const { user } = useAuth();
  const { data: analytics } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: getAdminPropertyAnalytics,
  });
  const { data: users } = useQuery({
    queryKey: ['admin-users'],
    queryFn: listAdminUsers,
  });
  const { data: agents } = useQuery({
    queryKey: ['admin-agents'],
    queryFn: listAdminAgents,
  });
  const { data: enquiries } = useQuery({
    queryKey: ['admin-enquiries'],
    queryFn: listAdminEnquiries,
  });
  const { data: visits } = useQuery({
    queryKey: ['admin-visits'],
    queryFn: listAdminVisits,
  });
  const { data: pendingPage } = useQuery({
    queryKey: ['admin-pending-properties', 0],
    queryFn: () => listPendingProperties(0, 5),
  });

  const pendingAgents =
    agents?.filter((a) => a.verificationStatus !== 'VERIFIED').length ?? 0;

  return (
    <DashboardLayout
      title="Admin Control Center"
      subtitle={user?.email || 'Platform Governance'}
      navItems={ADMIN_NAV_ITEMS}
    >
      <div className="rounded-2xl border border-[#e3e8f0] bg-white p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-[#0e1a2b]">
              Platform Analytics & Overview
            </h1>
            <p className="mt-1 text-sm text-[#64748b]">
              Monitor properties, approvals, verified agents, customer enquiries, and site visits.
            </p>
          </div>
          <Link
            to="/admin/reports"
            className="rounded-lg bg-[#0e1a2b] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1a3a63]"
          >
            View Detailed Reports →
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-4">
            <div className="flex items-center justify-between text-xs text-[#64748b]">
              <span>Total Properties</span>
              <Building2 className="h-4 w-4 text-[#0e1a2b]" />
            </div>
            <p className="mt-1 font-[Plus_Jakarta_Sans] text-2xl font-bold text-[#0e1a2b]">
              {analytics?.totalProperties ?? 0}
            </p>
            <p className="mt-1 text-xs text-[#0f8b6d]">
              {analytics?.activeCount ?? 0} Active • {analytics?.pendingApprovalCount ?? 0} Pending
            </p>
          </div>

          <div className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-4">
            <div className="flex items-center justify-between text-xs text-[#64748b]">
              <span>Registered Accounts</span>
              <Users className="h-4 w-4 text-[#0f8b6d]" />
            </div>
            <p className="mt-1 font-[Plus_Jakarta_Sans] text-2xl font-bold text-[#0e1a2b]">
              {users?.length ?? 0}
            </p>
            <p className="mt-1 text-xs text-[#64748b]">
              {agents?.length ?? 0} Agent Profiles ({pendingAgents} unverified)
            </p>
          </div>

          <div className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-4">
            <div className="flex items-center justify-between text-xs text-[#64748b]">
              <span>Customer Enquiries</span>
              <MessageSquare className="h-4 w-4 text-[#0e1a2b]" />
            </div>
            <p className="mt-1 font-[Plus_Jakarta_Sans] text-2xl font-bold text-[#0e1a2b]">
              {enquiries?.length ?? 0}
            </p>
            <p className="mt-1 text-xs text-[#64748b]">
              {enquiries?.filter((e) => e.status === 'NEW').length ?? 0} awaiting response
            </p>
          </div>

          <div className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-4">
            <div className="flex items-center justify-between text-xs text-[#64748b]">
              <span>Site Visits</span>
              <CalendarCheck className="h-4 w-4 text-[#0f8b6d]" />
            </div>
            <p className="mt-1 font-[Plus_Jakarta_Sans] text-2xl font-bold text-[#0f8b6d]">
              {visits?.length ?? 0}
            </p>
            <p className="mt-1 text-xs text-[#64748b]">
              {visits?.filter((v) => v.status === 'CONFIRMED').length ?? 0} confirmed appointments
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <BarBreakdown
            title="Properties by Category"
            entries={Object.entries(analytics?.byCategory ?? {})}
            colorClass="bg-[#0e1a2b]"
          />
          <BarBreakdown
            title="Properties by Status"
            entries={Object.entries(analytics?.byStatus ?? {})}
            colorClass="bg-[#0f8b6d]"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-[#e3e8f0] bg-white p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-[Plus_Jakarta_Sans] text-lg font-bold text-[#0e1a2b]">
            Pending Property Approvals ({pendingPage?.totalElements ?? 0})
          </h2>
          <Link to="/admin/approvals" className="text-sm font-semibold text-[#0f8b6d] hover:underline">
            Review Queue →
          </Link>
        </div>
        {!pendingPage || pendingPage.content.length === 0 ? (
          <p className="text-sm text-[#64748b]">No listings currently waiting for approval.</p>
        ) : (
          <div className="space-y-2">
            {pendingPage.content.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] px-4 py-3 text-sm"
              >
                <div>
                  <span className="font-semibold text-[#0e1a2b]">{p.propertyCode}</span> — {p.title}
                  <span className="ml-2 text-xs text-[#64748b]">({p.locality}, {p.city})</span>
                </div>
                <Badge variant="warning">PENDING APPROVAL</Badge>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');

  const { data: users, isLoading, isError, error } = useQuery({
    queryKey: ['admin-users'],
    queryFn: listAdminUsers,
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: 'ACTIVE' | 'SUSPENDED' }) =>
      updateAdminUserStatus(id, status),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      showToast(`${updated.username} is now ${updated.accountStatus}.`, 'success');
    },
    onError: (err) => {
      showToast(extractApiErrorMessage(err, 'Unable to update user status.'), 'error');
    },
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (users ?? []).filter((u) => {
      const matchesRole = roleFilter === 'ALL' || u.roles.includes(roleFilter);
      const matchesQuery =
        !q ||
        u.username.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q);
      return matchesRole && matchesQuery;
    });
  }, [users, search, roleFilter]);

  return (
    <DashboardLayout
      title="Admin Control Center"
      subtitle="Account & Access Governance"
      navItems={ADMIN_NAV_ITEMS}
    >
      <div className="rounded-2xl border border-[#e3e8f0] bg-white p-6 space-y-5">
        <div>
          <h1 className="font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-[#0e1a2b]">
            User Management
          </h1>
          <p className="mt-1 text-sm text-[#64748b]">
            Search registered users, inspect roles, and suspend or reactivate fraudulent accounts.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <Input
              label="Search by Name or Email"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search user email or full name..."
            />
          </div>
          <Select
            label="Role Filter"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            options={[
              { value: 'ALL', label: 'All Roles' },
              { value: 'CUSTOMER', label: 'Customer' },
              { value: 'AGENT', label: 'Agent' },
              { value: 'ADMIN', label: 'Admin' },
            ]}
          />
        </div>

        {isLoading ? (
          <Skeleton className="h-48 w-full" />
        ) : isError ? (
          <p className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
            {extractApiErrorMessage(error, 'Unable to load platform users.')}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#e3e8f0] text-xs uppercase text-[#64748b]">
                <tr>
                  <th className="py-3 pr-4">User</th>
                  <th className="py-3 pr-4">Roles</th>
                  <th className="py-3 pr-4">Provider</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-[#0e1a2b]">{u.username}</p>
                      <p className="text-xs text-[#64748b]">{u.email}</p>
                    </td>
                    <td className="py-3 pr-4">
                      <div className="flex flex-wrap gap-1">
                        {u.roles.map((r) => (
                          <Badge key={r} variant={r === 'ADMIN' ? 'navy' : 'neutral'}>
                            {r}
                          </Badge>
                        ))}
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-xs text-[#475569]">
                      {u.oauthProvider} {u.emailVerified ? '• Verified' : ''}
                    </td>
                    <td className="py-3 pr-4">
                      <Badge variant={u.accountStatus === 'ACTIVE' ? 'emerald' : 'danger'}>
                        {u.accountStatus}
                      </Badge>
                    </td>
                    <td className="py-3 text-right">
                      {u.email !== currentUser?.email && (
                        <Button
                          size="sm"
                          variant="outline"
                          loading={statusMutation.isPending}
                          onClick={() =>
                            statusMutation.mutate({
                              id: u.id,
                              status: u.accountStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE',
                            })
                          }
                        >
                          {u.accountStatus === 'ACTIVE' ? (
                            <>
                              <ShieldAlert className="h-3.5 w-3.5 text-rose-600" />
                              Suspend
                            </>
                          ) : (
                            <>
                              <ShieldCheck className="h-3.5 w-3.5 text-[#0f8b6d]" />
                              Activate
                            </>
                          )}
                        </Button>
                      )}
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

export function AdminAgentsPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');

  const { data: agents, isLoading, isError, error } = useQuery({
    queryKey: ['admin-agents'],
    queryFn: listAdminAgents,
  });

  const verifyMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: 'VERIFIED' | 'REJECTED' }) =>
      verifyAdminAgent(id, status),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['admin-agents'] });
      showToast(`Agent ${updated.fullName} marked ${updated.verificationStatus}.`, 'success');
    },
    onError: (err) => {
      showToast(extractApiErrorMessage(err, 'Unable to update verification.'), 'error');
    },
  });

  const accountMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: 'ACTIVE' | 'SUSPENDED' }) =>
      updateAdminAgentStatus(id, status),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['admin-agents'] });
      showToast(`${updated.fullName} account ${updated.accountStatus}.`, 'info');
    },
  });

  const filtered = (agents ?? []).filter((a) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      a.fullName.toLowerCase().includes(q) ||
      (a.agencyName || '').toLowerCase().includes(q) ||
      a.email.toLowerCase().includes(q)
    );
  });

  return (
    <DashboardLayout
      title="Admin Control Center"
      subtitle="Agent Verification & RERA Compliance"
      navItems={ADMIN_NAV_ITEMS}
    >
      <div className="rounded-2xl border border-[#e3e8f0] bg-white p-6 space-y-5">
        <div>
          <h1 className="font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-[#0e1a2b]">
            Agent Management & Verification
          </h1>
          <p className="mt-1 text-sm text-[#64748b]">
            Review agent credentials, RERA numbers, and approve or suspend agent profiles.
          </p>
        </div>

        <Input
          label="Search Agents"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search agent name, agency, or email..."
        />

        {isLoading ? (
          <Skeleton className="h-48 w-full" />
        ) : isError ? (
          <p className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
            {extractApiErrorMessage(error, 'Unable to load agents.')}
          </p>
        ) : (
          <div className="space-y-3">
            {filtered.map((agent) => (
              <div
                key={agent.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-[Plus_Jakarta_Sans] text-base font-bold text-[#0e1a2b]">
                      {agent.fullName}
                    </span>
                    <Badge variant={agent.verificationStatus === 'VERIFIED' ? 'emerald' : 'warning'}>
                      {agent.verificationStatus}
                    </Badge>
                    <Badge variant={agent.accountStatus === 'ACTIVE' ? 'navy' : 'danger'}>
                      {agent.accountStatus}
                    </Badge>
                  </div>
                  <p className="text-xs text-[#475569]">
                    {agent.agencyName || 'Independent Agent'} • {agent.primaryLocality || agent.city} • Exp: {agent.experienceYears} yrs
                  </p>
                  <p className="text-xs text-[#64748b]">
                    {agent.email} {agent.reraRegistrationNumber ? `• RERA: ${agent.reraRegistrationNumber}` : ''}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {agent.verificationStatus !== 'VERIFIED' && (
                    <Button
                      size="sm"
                      variant="accent"
                      loading={verifyMutation.isPending}
                      onClick={() => verifyMutation.mutate({ id: agent.id, status: 'VERIFIED' })}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Verify Agent
                    </Button>
                  )}
                  {agent.verificationStatus !== 'REJECTED' && (
                    <Button
                      size="sm"
                      variant="outline"
                      loading={verifyMutation.isPending}
                      onClick={() => verifyMutation.mutate({ id: agent.id, status: 'REJECTED' })}
                    >
                      <XCircle className="h-3.5 w-3.5 text-rose-600" />
                      Reject
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      accountMutation.mutate({
                        id: agent.id,
                        status: agent.accountStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE',
                      })
                    }
                  >
                    {agent.accountStatus === 'ACTIVE' ? 'Suspend' : 'Reactivate'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
