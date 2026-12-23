import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Trash2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Skeleton } from '../../components/common/Skeleton';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { CUSTOMER_NAV_ITEMS } from '../../components/layout/dashboardNav';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { extractApiErrorMessage } from '../../services/apiClient';
import {
  addEnquiryReply,
  getMyEnquiries,
  updateEnquiryStatus,
} from '../../services/enquiryService';
import { resolvePropertyImageUrl } from '../../services/propertyService';
import { formatInrPrice } from '../../services/searchService';
import {
  getCustomerProfile,
  listComparisons,
  listFavourites,
  removeComparison,
  removeFavourite,
  updateCustomerProfile,
} from '../../services/userService';
import { getMyVisits } from '../../services/visitService';

export function CustomerOverviewPage() {
  const { user } = useAuth();
  const { data: favourites } = useQuery({ queryKey: ['favourites'], queryFn: listFavourites });
  const { data: comparisons } = useQuery({ queryKey: ['comparisons'], queryFn: listComparisons });
  const { data: enquiries } = useQuery({ queryKey: ['my-enquiries'], queryFn: getMyEnquiries });
  const { data: visits } = useQuery({ queryKey: ['my-visits'], queryFn: getMyVisits });

  const upcomingVisitsCount =
    visits?.filter(
      (v) =>
        v.status === 'REQUESTED' ||
        v.status === 'CONFIRMED' ||
        v.status === 'RESCHEDULED'
    ).length ?? 0;

  return (
    <DashboardLayout
      title="Customer Portal"
      subtitle={user?.email || 'Buyer & Tenant Workspace'}
      navItems={CUSTOMER_NAV_ITEMS}
    >
      <div className="rounded-2xl border border-[#e3e8f0] bg-white p-6">
        <h1 className="font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-[#0e1a2b]">
          Welcome, {user?.username}
        </h1>
        <p className="mt-1 text-sm text-[#64748b]">
          Manage your saved Vijayawada properties, side-by-side comparisons, and enquiries.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-4">
            <span className="text-xs font-medium text-[#64748b]">Total Enquiries</span>
            <p className="mt-1 font-[Plus_Jakarta_Sans] text-2xl font-bold text-[#0e1a2b]">
              {enquiries?.length ?? 0}
            </p>
          </div>
          <div className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-4">
            <span className="text-xs font-medium text-[#64748b]">Saved Properties</span>
            <p className="mt-1 font-[Plus_Jakarta_Sans] text-2xl font-bold text-[#0f8b6d]">
              {favourites?.length ?? 0}
            </p>
          </div>
          <div className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-4">
            <span className="text-xs font-medium text-[#64748b]">Compared</span>
            <p className="mt-1 font-[Plus_Jakarta_Sans] text-2xl font-bold text-[#0e1a2b]">
              {comparisons?.length ?? 0}
            </p>
          </div>
          <div className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-4">
            <span className="text-xs font-medium text-[#64748b]">Upcoming Visits</span>
            <p className="mt-1 font-[Plus_Jakarta_Sans] text-2xl font-bold text-[#0e1a2b]">
              {upcomingVisitsCount}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#e3e8f0] bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-[Plus_Jakarta_Sans] text-lg font-bold text-[#0e1a2b]">
            Quick Actions
          </h2>
          <Link
            to="/search?city=Vijayawada"
            className="text-sm font-semibold text-[#0f8b6d] hover:underline"
          >
            Search Vijayawada Properties →
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
}

export function CustomerProfilePage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const { data: profile, isLoading } = useQuery({
    queryKey: ['customer-profile'],
    queryFn: getCustomerProfile,
  });

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredCity, setPreferredCity] = useState('');
  const [preferredLocality, setPreferredLocality] = useState('');
  const [initialized, setInitialized] = useState(false);

  if (profile && !initialized) {
    setFullName(profile.fullName || '');
    setPhone(profile.phone || '');
    setPreferredCity(profile.preferredCity || 'Vijayawada');
    setPreferredLocality(profile.preferredLocality || '');
    setInitialized(true);
  }

  const mutation = useMutation({
    mutationFn: () =>
      updateCustomerProfile({
        fullName,
        phone,
        preferredCity,
        preferredLocality,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customer-profile'] });
      showToast('Profile saved successfully.', 'success');
    },
    onError: (err) => showToast(extractApiErrorMessage(err), 'error'),
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    mutation.mutate();
  }

  return (
    <DashboardLayout
      title="Customer Portal"
      subtitle="Personal Profile Settings"
      navItems={CUSTOMER_NAV_ITEMS}
    >
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#e3e8f0] bg-white p-6 space-y-4"
      >
        <h1 className="font-[Plus_Jakarta_Sans] text-xl font-bold text-[#0e1a2b]">My Profile</h1>
        {isLoading ? (
          <Skeleton className="h-40 w-full" />
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
              <Input label="Email" value={profile?.email || ''} disabled />
              <Input
                label="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <Input
                label="Preferred City"
                value={preferredCity}
                onChange={(e) => setPreferredCity(e.target.value)}
              />
              <Input
                label="Preferred Locality"
                value={preferredLocality}
                onChange={(e) => setPreferredLocality(e.target.value)}
                placeholder="Benz Circle, Patamata..."
              />
            </div>
            <Button type="submit" variant="accent" loading={mutation.isPending}>
              Save Profile
            </Button>
          </>
        )}
      </form>
    </DashboardLayout>
  );
}

export function SavedPropertiesPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const { data: favourites, isLoading } = useQuery({
    queryKey: ['favourites'],
    queryFn: listFavourites,
  });

  const removeMutation = useMutation({
    mutationFn: (propertyId: number) => removeFavourite(propertyId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['favourites'] });
      showToast('Removed from saved properties.', 'info');
    },
  });

  return (
    <DashboardLayout
      title="Customer Portal"
      subtitle="Shortlisted Homes & Plots"
      navItems={CUSTOMER_NAV_ITEMS}
    >
      <div className="rounded-2xl border border-[#e3e8f0] bg-white p-6 space-y-4">
        <h1 className="font-[Plus_Jakarta_Sans] text-xl font-bold text-[#0e1a2b]">
          Saved Properties
        </h1>

        {isLoading && <Skeleton className="h-32 w-full" />}

        {!isLoading && (!favourites || favourites.length === 0) && (
          <p className="text-sm text-[#64748b]">
            You haven&apos;t saved any properties yet. Click the heart icon on any listing
            to shortlist it.
          </p>
        )}

        {favourites && favourites.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2">
            {favourites.map((fav) => (
              <div
                key={fav.id}
                className="flex gap-3 rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-3"
              >
                <img
                  src={resolvePropertyImageUrl(fav.coverImageUrl)}
                  alt={fav.propertyTitle}
                  className="h-20 w-24 shrink-0 rounded-lg object-cover"
                />
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/properties/${fav.propertyId}`}
                    className="line-clamp-1 font-[Plus_Jakarta_Sans] text-sm font-bold text-[#0e1a2b] hover:text-[#0f8b6d]"
                  >
                    {fav.propertyTitle}
                  </Link>
                  <p className="text-xs text-[#64748b]">
                    {fav.locality}, {fav.city}
                  </p>
                  <p className="mt-1 font-[Plus_Jakarta_Sans] text-sm font-bold text-[#0e1a2b]">
                    {formatInrPrice(Number(fav.price), fav.transactionType)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeMutation.mutate(fav.propertyId)}
                  aria-label="Remove saved property"
                  className="self-start rounded p-1.5 text-slate-400 hover:bg-white hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export function ComparedPropertiesPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const { data: items, isLoading } = useQuery({
    queryKey: ['comparisons'],
    queryFn: listComparisons,
  });

  const removeMutation = useMutation({
    mutationFn: (propertyId: number) => removeComparison(propertyId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comparisons'] });
      showToast('Removed from comparison.', 'info');
    },
  });

  return (
    <DashboardLayout
      title="Customer Portal"
      subtitle="Side-by-Side Comparison (up to 4)"
      navItems={CUSTOMER_NAV_ITEMS}
    >
      <div className="rounded-2xl border border-[#e3e8f0] bg-white p-6 space-y-4">
        <h1 className="font-[Plus_Jakarta_Sans] text-xl font-bold text-[#0e1a2b]">
          Compared Properties
        </h1>

        {isLoading && <Skeleton className="h-40 w-full" />}

        {!isLoading && (!items || items.length === 0) && (
          <p className="text-sm text-[#64748b]">
            No properties added for comparison yet. Open a property details page and click
            Compare.
          </p>
        )}

        {items && items.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#e3e8f0] text-xs uppercase text-[#64748b]">
                <tr>
                  <th className="py-2 pr-4">Feature</th>
                  {items.map((item) => (
                    <th key={item.id} className="py-2 px-3 min-w-[180px]">
                      <div className="flex items-center justify-between gap-2">
                        <Link
                          to={`/properties/${item.propertyId}`}
                          className="font-bold text-[#0e1a2b] hover:text-[#0f8b6d]"
                        >
                          {item.propertyCode}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeMutation.mutate(item.propertyId)}
                          className="text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-2.5 pr-4 font-semibold text-[#64748b]">Title</td>
                  {items.map((i) => (
                    <td key={i.id} className="py-2.5 px-3 font-medium text-[#0e1a2b]">
                      {i.propertyTitle}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-semibold text-[#64748b]">Price</td>
                  {items.map((i) => (
                    <td key={i.id} className="py-2.5 px-3 font-bold text-[#0f8b6d]">
                      {formatInrPrice(Number(i.price), i.transactionType)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-semibold text-[#64748b]">Location</td>
                  {items.map((i) => (
                    <td key={i.id} className="py-2.5 px-3">
                      {i.locality}, {i.city}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-semibold text-[#64748b]">Bedrooms</td>
                  {items.map((i) => (
                    <td key={i.id} className="py-2.5 px-3">
                      {i.bedrooms ?? '—'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-semibold text-[#64748b]">Area</td>
                  {items.map((i) => (
                    <td key={i.id} className="py-2.5 px-3">
                      {i.areaDisplay || '—'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-semibold text-[#64748b]">Verification</td>
                  {items.map((i) => (
                    <td key={i.id} className="py-2.5 px-3">
                      <Badge variant={i.verificationStatus === 'VERIFIED' ? 'emerald' : 'warning'}>
                        {i.verificationStatus}
                      </Badge>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export function MyEnquiriesPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [replyDrafts, setReplyDrafts] = useState<Record<number, string>>({});

  const { data: enquiries, isLoading } = useQuery({
    queryKey: ['my-enquiries'],
    queryFn: getMyEnquiries,
  });

  const cancelMutation = useMutation({
    mutationFn: (id: number) => updateEnquiryStatus(id, 'CANCELLED'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-enquiries'] });
      showToast('Enquiry cancelled.', 'info');
    },
  });

  const replyMutation = useMutation({
    mutationFn: ({ id, text }: { id: number; text: string }) => addEnquiryReply(id, text),
    onSuccess: (_, vars) => {
      setReplyDrafts((prev) => ({ ...prev, [vars.id]: '' }));
      queryClient.invalidateQueries({ queryKey: ['my-enquiries'] });
      showToast('Message sent to agent.', 'success');
    },
  });

  return (
    <DashboardLayout
      title="Customer Portal"
      subtitle="Your Property Enquiries"
      navItems={CUSTOMER_NAV_ITEMS}
    >
      <div className="rounded-2xl border border-[#e3e8f0] bg-white p-6 space-y-4">
        <h1 className="font-[Plus_Jakarta_Sans] text-xl font-bold text-[#0e1a2b]">
          My Enquiries
        </h1>

        {isLoading && <Skeleton className="h-32 w-full" />}

        {!isLoading && (!enquiries || enquiries.length === 0) && (
          <p className="text-sm text-[#64748b]">
            You have not submitted any property enquiries yet.
          </p>
        )}

        {enquiries && enquiries.length > 0 && (
          <div className="space-y-4">
            {enquiries.map((enq) => (
              <div
                key={enq.id}
                className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <Link
                      to={`/properties/${enq.propertyId}`}
                      className="font-[Plus_Jakarta_Sans] text-base font-bold text-[#0e1a2b] hover:text-[#0f8b6d]"
                    >
                      {enq.propertyTitle}
                    </Link>
                    <p className="text-xs text-[#64748b]">
                      {enq.propertyCode} • Agent: {enq.agentName}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={enq.status === 'CLOSED' || enq.status === 'CANCELLED' ? 'neutral' : 'emerald'}>
                      {enq.status}
                    </Badge>
                    {enq.status !== 'CANCELLED' && enq.status !== 'CLOSED' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => cancelMutation.mutate(enq.id)}
                      >
                        Cancel
                      </Button>
                    )}
                  </div>
                </div>

                <p className="text-sm text-[#1e293b]">{enq.message}</p>

                {enq.responses.length > 0 && (
                  <div className="space-y-2 border-t border-[#e3e8f0] pt-3">
                    {enq.responses.map((resp) => (
                      <div key={resp.id} className="rounded-lg bg-white p-2.5 text-xs">
                        <span className="font-semibold text-[#0e1a2b]">
                          {resp.responderName} ({resp.responderRole}):{' '}
                        </span>
                        <span className="text-[#475569]">{resp.responseText}</span>
                      </div>
                    ))}
                  </div>
                )}

                {enq.status !== 'CANCELLED' && enq.status !== 'CLOSED' && (
                  <div className="flex gap-2 pt-1">
                    <input
                      type="text"
                      value={replyDrafts[enq.id] || ''}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({ ...prev, [enq.id]: e.target.value }))
                      }
                      placeholder="Follow up with agent..."
                      className="h-9 flex-1 rounded-lg border border-[#e3e8f0] bg-white px-3 text-xs"
                    />
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={!replyDrafts[enq.id]?.trim()}
                      onClick={() =>
                        replyMutation.mutate({
                          id: enq.id,
                          text: replyDrafts[enq.id].trim(),
                        })
                      }
                    >
                      Reply
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
