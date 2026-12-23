import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2,
  ExternalLink,
  FolderPlus,
  Trash2,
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
import { useToast } from '../../hooks/useToast';
import { extractApiErrorMessage } from '../../services/apiClient';
import {
  approveAdminProperty,
  createAdminCategory,
  deleteAdminCategory,
  listAdminCategories,
  listAdminProperties,
  listPendingProperties,
  rejectAdminProperty,
  updateAdminCategory,
  verifyPropertyDocument,
} from '../../services/adminService';
import { formatInrPrice } from '../../services/searchService';

export function AdminPropertiesPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(0);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['admin-properties', statusFilter, page],
    queryFn: () => listAdminProperties(statusFilter, page, 12),
  });

  const approveMutation = useMutation({
    mutationFn: (id: number) => approveAdminProperty(id),
    onSuccess: (p) => {
      queryClient.invalidateQueries({ queryKey: ['admin-properties'] });
      queryClient.invalidateQueries({ queryKey: ['admin-pending-properties'] });
      queryClient.invalidateQueries({ queryKey: ['admin-analytics'] });
      showToast(`${p.propertyCode} approved and set ACTIVE.`, 'success');
    },
    onError: (err) => {
      showToast(extractApiErrorMessage(err, 'Unable to approve property.'), 'error');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (id: number) => rejectAdminProperty(id, 'Rejected by platform admin review'),
    onSuccess: (p) => {
      queryClient.invalidateQueries({ queryKey: ['admin-properties'] });
      queryClient.invalidateQueries({ queryKey: ['admin-pending-properties'] });
      queryClient.invalidateQueries({ queryKey: ['admin-analytics'] });
      showToast(`${p.propertyCode} rejected.`, 'info');
    },
  });

  return (
    <DashboardLayout
      title="Admin Control Center"
      subtitle="All Listings Directory"
      navItems={ADMIN_NAV_ITEMS}
    >
      <div className="rounded-2xl border border-[#e3e8f0] bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-[#0e1a2b]">
              Property Management
            </h1>
            <p className="mt-1 text-sm text-[#64748b]">
              View, filter, and moderate property listings across Vijayawada and Andhra Pradesh.
            </p>
          </div>
          <Select
            label="Filter by Status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(0);
            }}
            options={[
              { value: 'ALL', label: 'All Statuses' },
              { value: 'ACTIVE', label: 'Active' },
              { value: 'PENDING_APPROVAL', label: 'Pending Approval' },
              { value: 'DRAFT', label: 'Draft' },
              { value: 'REJECTED', label: 'Rejected' },
              { value: 'SOLD', label: 'Sold' },
              { value: 'RENTED', label: 'Rented' },
            ]}
          />
        </div>

        {isLoading ? (
          <Skeleton className="h-56 w-full" />
        ) : isError ? (
          <p className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
            {extractApiErrorMessage(error, 'Unable to load properties.')}
          </p>
        ) : !data || data.content.length === 0 ? (
          <p className="rounded-xl bg-[#f6f8fc] p-8 text-center text-sm text-[#64748b]">
            No listings match the selected status filter.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#e3e8f0] text-xs uppercase text-[#64748b]">
                <tr>
                  <th className="py-3 pr-4">Property</th>
                  <th className="py-3 pr-4">Category</th>
                  <th className="py-3 pr-4">Price</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.content.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-[#0e1a2b]">
                        {p.propertyCode} — {p.title}
                      </p>
                      <p className="text-xs text-[#64748b]">
                        {p.locality}, {p.city} • Agent: {p.agentName}
                      </p>
                    </td>
                    <td className="py-3 pr-4 text-xs text-[#475569]">
                      {p.category.replace(/_/g, ' ')} ({p.transactionType})
                    </td>
                    <td className="py-3 pr-4 font-semibold text-[#0e1a2b]">
                      {formatInrPrice(p.price, p.transactionType)}
                    </td>
                    <td className="py-3 pr-4">
                      <Badge
                        variant={
                          p.status === 'ACTIVE'
                            ? 'emerald'
                            : p.status === 'PENDING_APPROVAL'
                              ? 'warning'
                              : p.status === 'REJECTED'
                                ? 'danger'
                                : 'neutral'
                        }
                      >
                        {p.status}
                      </Badge>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          to={`/properties/${p.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#e3e8f0] px-2.5 py-1 text-xs font-semibold text-[#0e1a2b] hover:bg-slate-50"
                        >
                          View
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                        {p.status !== 'ACTIVE' && (
                          <Button
                            size="sm"
                            variant="accent"
                            onClick={() => approveMutation.mutate(p.id)}
                          >
                            Approve
                          </Button>
                        )}
                        {p.status !== 'REJECTED' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => rejectMutation.mutate(p.id)}
                          >
                            Reject
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-between pt-2 text-xs text-[#64748b]">
            <span>
              Page {data.number + 1} of {data.totalPages} ({data.totalElements} total)
            </span>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                Previous
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={data.number + 1 >= data.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export function AdminApprovalsPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [rejectReasons, setRejectReasons] = useState<Record<number, string>>({});

  const { data, isLoading } = useQuery({
    queryKey: ['admin-pending-properties', 0],
    queryFn: () => listPendingProperties(0, 20),
  });

  const approveMutation = useMutation({
    mutationFn: (id: number) => approveAdminProperty(id),
    onSuccess: (p) => {
      queryClient.invalidateQueries({ queryKey: ['admin-pending-properties'] });
      queryClient.invalidateQueries({ queryKey: ['admin-properties'] });
      queryClient.invalidateQueries({ queryKey: ['admin-analytics'] });
      showToast(`${p.propertyCode} approved for public search.`, 'success');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (id: number) =>
      rejectAdminProperty(
        id,
        rejectReasons[id] || 'Incomplete documentation or details'
      ),
    onSuccess: (p) => {
      queryClient.invalidateQueries({ queryKey: ['admin-pending-properties'] });
      queryClient.invalidateQueries({ queryKey: ['admin-properties'] });
      showToast(`${p.propertyCode} rejected.`, 'info');
    },
  });

  const verifyDocMutation = useMutation({
    mutationFn: ({
      propertyId,
      docId,
      status,
    }: {
      propertyId: number;
      docId: number;
      status: 'VERIFIED' | 'REJECTED';
    }) => verifyPropertyDocument(propertyId, docId, status, 'Reviewed by Admin'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-pending-properties'] });
      showToast('Document verification status updated.', 'success');
    },
  });

  return (
    <DashboardLayout
      title="Admin Control Center"
      subtitle="Property & Legal Document Moderation"
      navItems={ADMIN_NAV_ITEMS}
    >
      <div className="rounded-2xl border border-[#e3e8f0] bg-white p-6 space-y-5">
        <div>
          <h1 className="font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-[#0e1a2b]">
            Property Approvals Queue
          </h1>
          <p className="mt-1 text-sm text-[#64748b]">
            Verify uploaded legal documents and approve eligible listings before they appear in public search.
          </p>
        </div>

        {isLoading ? (
          <Skeleton className="h-48 w-full" />
        ) : !data || data.content.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#e3e8f0] bg-[#f6f8fc] p-10 text-center text-sm text-[#64748b]">
            All submitted listings have been reviewed. Pending queue is empty.
          </div>
        ) : (
          <div className="space-y-4">
            {data.content.map((p) => (
              <div
                key={p.id}
                className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-[Plus_Jakarta_Sans] text-lg font-bold text-[#0e1a2b]">
                      {p.propertyCode} — {p.title}
                    </h2>
                    <p className="text-xs text-[#64748b]">
                      {p.locality}, {p.city} • {formatInrPrice(p.price, p.transactionType)} • Agent: {p.agentName}
                    </p>
                  </div>
                  <Badge variant="warning">PENDING APPROVAL</Badge>
                </div>

                {p.documents && p.documents.length > 0 && (
                  <div className="space-y-2 rounded-lg border border-[#e3e8f0] bg-white p-3">
                    <p className="text-xs font-bold uppercase text-[#64748b]">
                      Legal Documents Submitted
                    </p>
                    {p.documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex flex-wrap items-center justify-between gap-2 text-xs"
                      >
                        <span className="font-medium text-[#0e1a2b]">
                          {doc.documentName} ({doc.uploaded ? 'Uploaded' : 'Not Uploaded'})
                        </span>
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={
                              doc.verificationStatus === 'VERIFIED'
                                ? 'emerald'
                                : doc.verificationStatus === 'REJECTED'
                                  ? 'danger'
                                  : 'warning'
                            }
                          >
                            {doc.verificationStatus}
                          </Badge>
                          {doc.id != null && doc.uploaded && doc.verificationStatus !== 'VERIFIED' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                verifyDocMutation.mutate({
                                  propertyId: p.id,
                                  docId: doc.id!,
                                  status: 'VERIFIED',
                                })
                              }
                            >
                              Verify Doc
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-end gap-3">
                  <div className="flex-1 min-w-52">
                    <Input
                      label="Rejection Reason (if rejecting)"
                      value={rejectReasons[p.id] || ''}
                      onChange={(e) =>
                        setRejectReasons((prev) => ({
                          ...prev,
                          [p.id]: e.target.value,
                        }))
                      }
                      placeholder="Optional note for agent..."
                    />
                  </div>
                  <Button
                    variant="accent"
                    loading={approveMutation.isPending}
                    onClick={() => approveMutation.mutate(p.id)}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Approve Listing
                  </Button>
                  <Button
                    variant="outline"
                    loading={rejectMutation.isPending}
                    onClick={() => rejectMutation.mutate(p.id)}
                  >
                    <XCircle className="h-4 w-4 text-rose-600" />
                    Reject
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

export function AdminCategoriesPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const { data: categories, isLoading } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: listAdminCategories,
  });

  const createMutation = useMutation({
    mutationFn: () =>
      createAdminCategory({
        code,
        name,
        description,
        displayOrder: (categories?.length ?? 0) + 1,
        active: true,
      }),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      showToast(`Category "${created.name}" created.`, 'success');
      setCode('');
      setName('');
      setDescription('');
    },
    onError: (err) => {
      showToast(extractApiErrorMessage(err, 'Unable to create category.'), 'error');
    },
  });

  const toggleMutation = useMutation({
    mutationFn: (cat: { id: number; code: string; name: string; description: string | null; displayOrder: number; active: boolean }) =>
      updateAdminCategory(cat.id, {
        code: cat.code,
        name: cat.name,
        description: cat.description || undefined,
        displayOrder: cat.displayOrder,
        active: !cat.active,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      showToast('Category visibility updated.', 'info');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteAdminCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      showToast('Category deleted.', 'info');
    },
  });

  function handleCreate(e: FormEvent) {
    e.preventDefault();
    createMutation.mutate();
  }

  return (
    <DashboardLayout
      title="Admin Control Center"
      subtitle="Property Categories Configuration"
      navItems={ADMIN_NAV_ITEMS}
    >
      <div className="rounded-2xl border border-[#e3e8f0] bg-white p-6 space-y-6">
        <div>
          <h1 className="font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-[#0e1a2b]">
            Category Management
          </h1>
          <p className="mt-1 text-sm text-[#64748b]">
            Manage supported real estate categories displayed in search and listing forms.
          </p>
        </div>

        <form
          onSubmit={handleCreate}
          className="grid gap-3 rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-4 sm:grid-cols-4"
        >
          <Input
            label="Code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="PENTHOUSE"
            required
          />
          <Input
            label="Display Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Penthouse"
            required
          />
          <Input
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional summary..."
          />
          <div className="flex items-end">
            <Button
              type="submit"
              variant="accent"
              className="w-full"
              loading={createMutation.isPending}
            >
              <FolderPlus className="h-4 w-4" />
              Add Category
            </Button>
          </div>
        </form>

        {isLoading ? (
          <Skeleton className="h-48 w-full" />
        ) : (
          <div className="space-y-2">
            {(categories ?? []).map((cat) => (
              <div
                key={cat.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e3e8f0] bg-white p-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-[Plus_Jakarta_Sans] text-sm font-bold text-[#0e1a2b]">
                      {cat.name}
                    </span>
                    <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-[#475569]">
                      {cat.code}
                    </code>
                    <Badge variant={cat.active ? 'emerald' : 'neutral'}>
                      {cat.active ? 'Active' : 'Disabled'}
                    </Badge>
                  </div>
                  {cat.description && (
                    <p className="mt-1 text-xs text-[#64748b]">{cat.description}</p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => toggleMutation.mutate(cat)}
                  >
                    {cat.active ? 'Disable' : 'Enable'}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => deleteMutation.mutate(cat.id)}
                  >
                    <Trash2 className="h-4 w-4 text-rose-600" />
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
