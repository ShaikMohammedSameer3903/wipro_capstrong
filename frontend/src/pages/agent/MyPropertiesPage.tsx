import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Archive, Edit3, MapPin, PlusCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Skeleton } from '../../components/common/Skeleton';
import { useToast } from '../../hooks/useToast';
import { extractApiErrorMessage } from '../../services/apiClient';
import {
  archiveProperty,
  getMyAgentProperties,
  resolvePropertyImageUrl,
  updatePropertyStatus,
} from '../../services/propertyService';

export default function MyPropertiesPage() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data: properties, isLoading, isError, error } = useQuery({
    queryKey: ['agent-properties'],
    queryFn: getMyAgentProperties,
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      updatePropertyStatus(id, status, `Updated by agent to ${status}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agent-properties'] });
      showToast('Property status updated.', 'success');
    },
    onError: (err) => {
      showToast(extractApiErrorMessage(err), 'error');
    },
  });

  const archiveMutation = useMutation({
    mutationFn: (id: number) => archiveProperty(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agent-properties'] });
      showToast('Property archived.', 'info');
    },
    onError: (err) => {
      showToast(extractApiErrorMessage(err), 'error');
    },
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0f8b6d]">
            Agent Workspace
          </p>
          <h1 className="mt-1 font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-[#0e1a2b] sm:text-3xl">
            My Property Listings
          </h1>
        </div>
        <Link
          to="/agent/properties/new"
          className="inline-flex items-center gap-2 rounded-lg bg-[#0f8b6d] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b6e56]"
        >
          <PlusCircle className="h-4 w-4" />
          Add New Property
        </Link>
      </div>

      {isLoading && (
        <div className="mt-8 space-y-4">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      )}

      {isError && (
        <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          {extractApiErrorMessage(error, 'Unable to load your property listings.')}
        </div>
      )}

      {!isLoading && !isError && properties && properties.length === 0 && (
        <div className="mt-8 rounded-2xl border border-[#e3e8f0] bg-white p-10 text-center">
          <h2 className="font-[Plus_Jakarta_Sans] text-lg font-bold text-[#0e1a2b]">
            No properties listed yet
          </h2>
          <p className="mt-1 text-sm text-[#64748b]">
            Publish your first apartment, house, villa, or plot listing in Vijayawada.
          </p>
          <Link
            to="/agent/properties/new"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#0e1a2b] px-5 py-2.5 text-sm font-semibold text-white"
          >
            <PlusCircle className="h-4 w-4" />
            Create Listing
          </Link>
        </div>
      )}

      {properties && properties.length > 0 && (
        <div className="mt-8 space-y-4">
          {properties.map((prop) => (
            <div
              key={prop.id}
              className="flex flex-col gap-4 rounded-2xl border border-[#e3e8f0] bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-4">
                <img
                  src={resolvePropertyImageUrl(prop.images?.[0]?.imageUrl)}
                  alt={prop.title}
                  className="h-24 w-32 shrink-0 rounded-xl object-cover bg-slate-100"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={prop.status === 'ACTIVE' ? 'emerald' : 'warning'}>
                      {prop.status}
                    </Badge>
                    <span className="text-xs font-medium text-[#64748b]">
                      {prop.propertyCode}
                    </span>
                  </div>
                  <h2 className="mt-1 font-[Plus_Jakarta_Sans] text-base font-bold text-[#0e1a2b]">
                    {prop.title}
                  </h2>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-[#64748b]">
                    <MapPin className="h-3.5 w-3.5 text-[#0f8b6d]" />
                    {prop.locality}, {prop.city} • ₹{Number(prop.price).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to={`/agent/properties/${prop.id}/edit`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#e3e8f0] px-3 text-xs font-semibold text-[#0e1a2b] hover:bg-slate-50"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </Link>
                {prop.status === 'ACTIVE' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      statusMutation.mutate({
                        id: prop.id,
                        status: prop.transactionType === 'BUY' ? 'SOLD' : 'RENTED',
                      })
                    }
                  >
                    Mark {prop.transactionType === 'BUY' ? 'Sold' : 'Rented'}
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => archiveMutation.mutate(prop.id)}
                >
                  <Archive className="h-3.5 w-3.5 text-slate-500" />
                  Archive
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
