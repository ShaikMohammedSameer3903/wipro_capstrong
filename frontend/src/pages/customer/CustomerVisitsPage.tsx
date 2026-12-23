import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarCheck, CalendarClock, MapPin, XCircle } from 'lucide-react';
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
  cancelVisit,
  getAvailableSlots,
  getMyVisits,
  rescheduleVisit,
  type VisitAppointment,
} from '../../services/visitService';

const STATUS_VARIANTS: Record<string, 'emerald' | 'warning' | 'danger' | 'neutral' | 'navy'> = {
  REQUESTED: 'warning',
  CONFIRMED: 'emerald',
  RESCHEDULED: 'navy',
  COMPLETED: 'neutral',
  CANCELLED: 'danger',
  REJECTED: 'danger',
};

export function CustomerVisitsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [rescheduleTarget, setRescheduleTarget] = useState<VisitAppointment | null>(null);
  const [newDate, setNewDate] = useState('');
  const [newSlotStart, setNewSlotStart] = useState('');
  const [rescheduleNotes, setRescheduleNotes] = useState('');

  const { data: visits, isLoading, isError, error } = useQuery({
    queryKey: ['my-visits'],
    queryFn: getMyVisits,
  });

  const { data: availableSlots, isLoading: slotsLoading } = useQuery({
    queryKey: [
      'reschedule-slots',
      rescheduleTarget?.agentId,
      rescheduleTarget?.propertyId,
      newDate,
    ],
    queryFn: () =>
      getAvailableSlots(
        rescheduleTarget!.agentId,
        rescheduleTarget!.propertyId,
        newDate
      ),
    enabled: Boolean(rescheduleTarget && newDate),
  });

  const rescheduleMutation = useMutation({
    mutationFn: () =>
      rescheduleVisit(rescheduleTarget!.id, newDate, newSlotStart, rescheduleNotes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-visits'] });
      showToast('Site visit rescheduled and agent notified.', 'success');
      setRescheduleTarget(null);
      setNewSlotStart('');
      setRescheduleNotes('');
    },
    onError: (err) => {
      showToast(extractApiErrorMessage(err, 'Unable to reschedule visit.'), 'error');
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (id: number) => cancelVisit(id, 'Cancelled by customer'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-visits'] });
      showToast('Site visit cancelled.', 'info');
    },
    onError: (err) => {
      showToast(extractApiErrorMessage(err, 'Unable to cancel visit.'), 'error');
    },
  });

  function openRescheduleModal(visit: VisitAppointment) {
    setRescheduleTarget(visit);
    setNewDate(visit.visitDate);
    setNewSlotStart('');
    setRescheduleNotes('');
  }

  function handleRescheduleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!newSlotStart) {
      showToast('Please select an available time slot.', 'error');
      return;
    }
    rescheduleMutation.mutate();
  }

  const todayIso = new Date().toISOString().split('T')[0];

  return (
    <DashboardLayout
      title="Customer Portal"
      subtitle={user?.email || 'Buyer & Tenant Workspace'}
      navItems={CUSTOMER_NAV_ITEMS}
    >
      <div className="rounded-2xl border border-[#e3e8f0] bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-[#0e1a2b]">
              Scheduled Site Visits
            </h1>
            <p className="mt-1 text-sm text-[#64748b]">
              Track appointment confirmations, reschedule slots, or cancel upcoming property tours.
            </p>
          </div>
          <Link
            to="/search?city=Vijayawada"
            className="rounded-lg bg-[#0f8b6d] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0b6e56]"
          >
            Browse Properties
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : isError ? (
          <p className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
            {extractApiErrorMessage(error, 'Unable to load scheduled visits.')}
          </p>
        ) : !visits || visits.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#e3e8f0] bg-[#f6f8fc] p-10 text-center">
            <CalendarCheck className="mx-auto h-8 w-8 text-[#64748b]" />
            <p className="mt-2 font-[Plus_Jakarta_Sans] text-base font-bold text-[#0e1a2b]">
              No site visits scheduled yet
            </p>
            <p className="mt-1 text-sm text-[#64748b]">
              Open any property listing in Vijayawada and click Schedule Site Visit.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {visits.map((visit) => {
              const isMutable =
                visit.status === 'REQUESTED' ||
                visit.status === 'CONFIRMED' ||
                visit.status === 'RESCHEDULED';
              return (
                <div
                  key={visit.id}
                  className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/properties/${visit.propertyId}`}
                          className="font-[Plus_Jakarta_Sans] text-base font-bold text-[#0e1a2b] hover:underline"
                        >
                          {visit.propertyCode} — {visit.propertyTitle}
                        </Link>
                        <Badge variant={STATUS_VARIANTS[visit.status] || 'neutral'}>
                          {visit.status}
                        </Badge>
                      </div>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-[#64748b]">
                        <MapPin className="h-3.5 w-3.5" />
                        {[visit.propertyLocality, visit.propertyCity].filter(Boolean).join(', ') || 'Vijayawada'}
                        <span>•</span>
                        <span>Agent: {visit.agentName}</span>
                      </p>
                    </div>

                    <div className="text-right text-sm font-semibold text-[#0e1a2b]">
                      <p>{visit.visitDate}</p>
                      <p className="text-xs text-[#0f8b6d]">
                        {visit.slotStart.slice(0, 5)} – {visit.slotEnd.slice(0, 5)}
                      </p>
                    </div>
                  </div>

                  {visit.customerNotes && (
                    <p className="rounded-lg border border-[#e3e8f0] bg-white px-3 py-2 text-xs text-[#334155]">
                      <span className="font-semibold">Your Note:</span> {visit.customerNotes}
                    </p>
                  )}
                  {visit.agentNotes && (
                    <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-[#0b6e56]">
                      <span className="font-semibold">Agent Update:</span> {visit.agentNotes}
                    </p>
                  )}

                  {isMutable && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openRescheduleModal(visit)}
                      >
                        <CalendarClock className="h-3.5 w-3.5" />
                        Reschedule
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        loading={cancelMutation.isPending}
                        onClick={() => cancelMutation.mutate(visit.id)}
                      >
                        <XCircle className="h-3.5 w-3.5 text-rose-600" />
                        Cancel Visit
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {rescheduleTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Reschedule site visit"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
        >
          <form
            onSubmit={handleRescheduleSubmit}
            className="w-full max-w-md space-y-4 rounded-2xl border border-[#e3e8f0] bg-white p-6 shadow-xl"
          >
            <h2 className="font-[Plus_Jakarta_Sans] text-lg font-bold text-[#0e1a2b]">
              Reschedule Visit — {rescheduleTarget.propertyCode}
            </h2>
            <Input
              label="New Date"
              type="date"
              min={todayIso}
              value={newDate}
              onChange={(e) => {
                setNewDate(e.target.value);
                setNewSlotStart('');
              }}
              required
            />

            <div className="space-y-2">
              <span className="block text-sm font-medium text-[#1e293b]">
                Available Slots
              </span>
              {slotsLoading ? (
                <Skeleton className="h-16 w-full" />
              ) : !availableSlots || availableSlots.length === 0 ? (
                <p className="rounded-lg bg-[#f6f8fc] p-3 text-xs text-[#64748b]">
                  No slots available on this date. Pick another working day.
                </p>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {availableSlots.map((slot) => (
                    <button
                      key={slot.startTime}
                      type="button"
                      disabled={!slot.available}
                      onClick={() => setNewSlotStart(slot.startTime)}
                      className={`rounded-lg border px-2 py-2 text-xs font-semibold transition ${
                        !slot.available
                          ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 line-through'
                          : newSlotStart === slot.startTime
                            ? 'border-[#0f8b6d] bg-[#0f8b6d] text-white'
                            : 'border-[#e3e8f0] bg-white text-[#0e1a2b] hover:border-[#0f8b6d]'
                      }`}
                    >
                      {slot.startTime.slice(0, 5)}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <Input
              label="Reason / Note (optional)"
              value={rescheduleNotes}
              onChange={(e) => setRescheduleNotes(e.target.value)}
              placeholder="Preferred time update..."
            />

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setRescheduleTarget(null)}>
                Close
              </Button>
              <Button type="submit" variant="accent" loading={rescheduleMutation.isPending}>
                Confirm New Time
              </Button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
