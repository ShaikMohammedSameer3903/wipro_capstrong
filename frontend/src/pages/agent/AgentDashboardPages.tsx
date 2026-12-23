import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  MessageSquare,
  PlusCircle,
  UserCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Skeleton } from '../../components/common/Skeleton';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { AGENT_NAV_ITEMS } from '../../components/layout/dashboardNav';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { extractApiErrorMessage } from '../../services/apiClient';
import {
  getAgentEnquiries,
  updateEnquiryStatus,
} from '../../services/enquiryService';
import { getMyAgentProperties } from '../../services/propertyService';
import {
  getMyAgentProfile,
  updateMyAgentProfile,
} from '../../services/userService';
import { getAgentVisits } from '../../services/visitService';

export function AgentOverviewPage() {
  const { user } = useAuth();
  const { data: properties } = useQuery({
    queryKey: ['agent-properties'],
    queryFn: getMyAgentProperties,
  });
  const { data: enquiries } = useQuery({
    queryKey: ['agent-enquiries'],
    queryFn: getAgentEnquiries,
  });
  const { data: visits } = useQuery({
    queryKey: ['agent-visits'],
    queryFn: getAgentVisits,
  });
  const { data: profile } = useQuery({
    queryKey: ['my-agent-profile'],
    queryFn: getMyAgentProfile,
  });

  const activeCount = properties?.filter((p) => p.status === 'ACTIVE').length ?? 0;
  const pendingCount = properties?.filter((p) => p.status === 'PENDING_APPROVAL').length ?? 0;
  const upcomingVisits =
    visits?.filter(
      (v) =>
        v.status === 'REQUESTED' ||
        v.status === 'CONFIRMED' ||
        v.status === 'RESCHEDULED'
    ).length ?? 0;

  return (
    <DashboardLayout
      title="Agent Workspace"
      subtitle={user?.email || 'Verified Listing Partner'}
      navItems={AGENT_NAV_ITEMS}
    >
      <div className="rounded-2xl border border-[#e3e8f0] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-[#0e1a2b]">
              Agent Dashboard — {user?.username}
            </h1>
            <p className="mt-1 text-sm text-[#64748b]">
              Manage property listings, customer enquiries, and verification status.
            </p>
          </div>
          <Badge variant={profile?.verificationStatus === 'VERIFIED' ? 'emerald' : 'warning'}>
            <UserCheck className="h-3.5 w-3.5" />
            {profile?.verificationStatus || 'PENDING'}
          </Badge>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-4">
            <span className="text-xs font-medium text-[#64748b]">Total Properties</span>
            <p className="mt-1 font-[Plus_Jakarta_Sans] text-2xl font-bold text-[#0e1a2b]">
              {properties?.length ?? 0}
            </p>
          </div>
          <div className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-4">
            <span className="text-xs font-medium text-[#64748b]">Active Listings</span>
            <p className="mt-1 font-[Plus_Jakarta_Sans] text-2xl font-bold text-[#0f8b6d]">
              {activeCount}
            </p>
          </div>
          <div className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-4">
            <span className="text-xs font-medium text-[#64748b]">Pending Approvals</span>
            <p className="mt-1 font-[Plus_Jakarta_Sans] text-2xl font-bold text-amber-700">
              {pendingCount}
            </p>
          </div>
          <div className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-4">
            <span className="text-xs font-medium text-[#64748b]">Total Enquiries</span>
            <p className="mt-1 font-[Plus_Jakarta_Sans] text-2xl font-bold text-[#0e1a2b]">
              {enquiries?.length ?? 0}
            </p>
          </div>
          <div className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-4">
            <span className="text-xs font-medium text-[#64748b]">Upcoming Visits</span>
            <p className="mt-1 font-[Plus_Jakarta_Sans] text-2xl font-bold text-[#0f8b6d]">
              {upcomingVisits}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          to="/agent/properties/new"
          className="inline-flex items-center gap-2 rounded-lg bg-[#0f8b6d] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0b6e56]"
        >
          <PlusCircle className="h-4 w-4" />
          Add New Property
        </Link>
        <Link
          to="/agent/enquiries"
          className="inline-flex items-center gap-2 rounded-lg border border-[#e3e8f0] bg-white px-4 py-2.5 text-sm font-semibold text-[#0e1a2b] hover:bg-slate-50"
        >
          <MessageSquare className="h-4 w-4" />
          Respond to Enquiries
        </Link>
      </div>
    </DashboardLayout>
  );
}

export function AgentEnquiriesPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [replyDrafts, setReplyDrafts] = useState<Record<number, string>>({});

  const { data: enquiries, isLoading } = useQuery({
    queryKey: ['agent-enquiries'],
    queryFn: getAgentEnquiries,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, status, reply }: { id: number; status: string; reply?: string }) =>
      updateEnquiryStatus(id, status, reply),
    onSuccess: (_, vars) => {
      setReplyDrafts((prev) => ({ ...prev, [vars.id]: '' }));
      queryClient.invalidateQueries({ queryKey: ['agent-enquiries'] });
      showToast('Enquiry updated.', 'success');
    },
    onError: (err) => showToast(extractApiErrorMessage(err), 'error'),
  });

  const filtered = (enquiries || []).filter(
    (e) => statusFilter === 'ALL' || e.status === statusFilter
  );

  return (
    <DashboardLayout
      title="Agent Workspace"
      subtitle="Customer Enquiries"
      navItems={AGENT_NAV_ITEMS}
    >
      <div className="rounded-2xl border border-[#e3e8f0] bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-[Plus_Jakarta_Sans] text-xl font-bold text-[#0e1a2b]">
            Property Enquiries
          </h1>
          <select
            aria-label="Filter enquiries by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-lg border border-[#e3e8f0] bg-white px-3 text-xs font-semibold text-[#0e1a2b]"
          >
            <option value="ALL">All Statuses</option>
            <option value="NEW">New</option>
            <option value="CONTACTED">Contacted</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="CLOSED">Closed</option>
          </select>
        </div>

        {isLoading && <Skeleton className="h-32 w-full" />}

        {!isLoading && filtered.length === 0 && (
          <p className="text-sm text-[#64748b]">No enquiries match the selected filter.</p>
        )}

        {filtered.map((enq) => (
          <div
            key={enq.id}
            className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-[Plus_Jakarta_Sans] text-base font-bold text-[#0e1a2b]">
                  {enq.propertyTitle} ({enq.propertyCode})
                </p>
                <p className="text-xs text-[#64748b]">
                  From: <strong>{enq.customerName}</strong> • {enq.customerEmail} •{' '}
                  {enq.customerPhone}
                </p>
              </div>
              <Badge variant={enq.status === 'NEW' ? 'warning' : 'emerald'}>
                {enq.status}
              </Badge>
            </div>

            <p className="text-sm text-[#1e293b]">{enq.message}</p>

            {enq.responses.length > 0 && (
              <div className="space-y-1.5 border-t border-[#e3e8f0] pt-2.5">
                {enq.responses.map((r) => (
                  <div key={r.id} className="rounded-lg bg-white p-2.5 text-xs">
                    <strong className="text-[#0e1a2b]">{r.responderName}:</strong>{' '}
                    <span className="text-[#475569]">{r.responseText}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <input
                type="text"
                value={replyDrafts[enq.id] || ''}
                onChange={(e) =>
                  setReplyDrafts((prev) => ({ ...prev, [enq.id]: e.target.value }))
                }
                placeholder="Write a response to the customer..."
                className="h-9 min-w-[220px] flex-1 rounded-lg border border-[#e3e8f0] bg-white px-3 text-xs"
              />
              <Button
                variant="accent"
                size="sm"
                onClick={() =>
                  updateMutation.mutate({
                    id: enq.id,
                    status: 'CONTACTED',
                    reply: replyDrafts[enq.id]?.trim() || undefined,
                  })
                }
              >
                Mark Contacted
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  updateMutation.mutate({
                    id: enq.id,
                    status: 'IN_PROGRESS',
                    reply: replyDrafts[enq.id]?.trim() || undefined,
                  })
                }
              >
                In Progress
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  updateMutation.mutate({
                    id: enq.id,
                    status: 'CLOSED',
                    reply: replyDrafts[enq.id]?.trim() || undefined,
                  })
                }
              >
                Close
              </Button>
            </div>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}

export function AgentProfilePage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const { data: profile, isLoading } = useQuery({
    queryKey: ['my-agent-profile'],
    queryFn: getMyAgentProfile,
  });

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [agencyName, setAgencyName] = useState('');
  const [reraNumber, setReraNumber] = useState('');
  const [experienceYears, setExperienceYears] = useState('0');
  const [primaryLocality, setPrimaryLocality] = useState('');
  const [bio, setBio] = useState('');
  const [verificationDocUrl, setVerificationDocUrl] = useState('');
  const [initialized, setInitialized] = useState(false);

  if (profile && !initialized) {
    setFullName(profile.fullName || '');
    setPhone(profile.phone || '');
    setAgencyName(profile.agencyName || '');
    setReraNumber(profile.reraRegistrationNumber || '');
    setExperienceYears(String(profile.experienceYears || 0));
    setPrimaryLocality(profile.primaryLocality || '');
    setBio(profile.bio || '');
    setVerificationDocUrl(profile.verificationDocumentUrl || '');
    setInitialized(true);
  }

  const mutation = useMutation({
    mutationFn: () =>
      updateMyAgentProfile({
        fullName,
        phone,
        agencyName,
        reraRegistrationNumber: reraNumber,
        experienceYears: Number(experienceYears) || 0,
        city: 'Vijayawada',
        primaryLocality,
        bio,
        verificationDocumentUrl: verificationDocUrl,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-agent-profile'] });
      showToast('Agent profile updated.', 'success');
    },
    onError: (err) => showToast(extractApiErrorMessage(err), 'error'),
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    mutation.mutate();
  }

  return (
    <DashboardLayout
      title="Agent Workspace"
      subtitle="Profile & Verification"
      navItems={AGENT_NAV_ITEMS}
    >
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#e3e8f0] bg-white p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="font-[Plus_Jakarta_Sans] text-xl font-bold text-[#0e1a2b]">
            Agent Profile &amp; Verification Status
          </h1>
          <Badge variant={profile?.verificationStatus === 'VERIFIED' ? 'emerald' : 'warning'}>
            {profile?.verificationStatus || 'PENDING'}
          </Badge>
        </div>

        {isLoading ? (
          <Skeleton className="h-44 w-full" />
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
              <Input
                label="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <Input
                label="Agency Name"
                value={agencyName}
                onChange={(e) => setAgencyName(e.target.value)}
              />
              <Input
                label="RERA Registration Reference"
                value={reraNumber}
                onChange={(e) => setReraNumber(e.target.value)}
              />
              <Input
                label="Experience (Years)"
                type="number"
                value={experienceYears}
                onChange={(e) => setExperienceYears(e.target.value)}
              />
              <Input
                label="Primary Locality (Vijayawada)"
                value={primaryLocality}
                onChange={(e) => setPrimaryLocality(e.target.value)}
              />
            </div>

            <Input
              label="Verification Document Reference URL"
              value={verificationDocUrl}
              onChange={(e) => setVerificationDocUrl(e.target.value)}
              placeholder="Link to RERA certificate / agency ID"
              hint="Admin review is required before your profile receives the Verified Agent badge."
            />

            <div className="space-y-1.5">
              <label htmlFor="agent-bio" className="block text-sm font-medium text-[#1e293b]">
                Agent Bio
              </label>
              <textarea
                id="agent-bio"
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full rounded-lg border border-[#e3e8f0] bg-white p-3 text-sm"
              />
            </div>

            <Button type="submit" variant="accent" loading={mutation.isPending}>
              Save Profile &amp; Submit Verification
            </Button>
          </>
        )}
      </form>
    </DashboardLayout>
  );
}
