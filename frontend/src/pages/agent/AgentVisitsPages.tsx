import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  Clock,
  XCircle,
} from 'lucide-react';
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
  cancelVisit,
  getAgentAvailability,
  getAgentVisits,
  rescheduleVisit,
  updateAgentAvailability,
  updateVisitStatus,
  type AvailabilityRule,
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

const DAY_NAMES = ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function AgentVisitsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [notesById, setNotesById] = useState<Record<number, string>>({});
  const [rescheduleTarget, setRescheduleTarget] = useState<VisitAppointment | null>(null);
  const [newDate, setNewDate] = useState('');
  const [newSlotStart, setNewSlotStart] = useState('11:00');
  const [reschedNote, setReschedNote] = useState('');

  const { data: visits, isLoading, isError, error } = useQuery({
    queryKey: ['agent-visits'],
    queryFn: getAgentVisits,
  });

  const statusMutation = useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: number;
      status: 'CONFIRMED' | 'REJECTED' | 'COMPLETED';
    }) => updateVisitStatus(id, status, notesById[id]),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['agent-visits'] });
      showToast(`Visit #${updated.id} updated to ${updated.status}.`, 'success');
    },
    onError: (err) => {
      showToast(extractApiErrorMessage(err, 'Unable to update visit status.'), 'error');
    },
  });

  const rescheduleMutation = useMutation({
    mutationFn: () =>
      rescheduleVisit(rescheduleTarget!.id, newDate, newSlotStart, reschedNote),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agent-visits'] });
      showToast('Suggested new time sent to customer.', 'success');
      setRescheduleTarget(null);
    },
    onError: (err) => {
      showToast(extractApiErrorMessage(err, 'Unable to reschedule visit.'), 'error');
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (id: number) => cancelVisit(id, 'Cancelled by agent'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agent-visits'] });
      showToast('Visit appointment cancelled.', 'info');
    },
  });

  const todayIso = new Date().toISOString().split('T')[0];

  function handleRescheduleSubmit(e: FormEvent) {
    e.preventDefault();
    rescheduleMutation.mutate();
  }

  return (
    <DashboardLayout
      title="Agent Workspace"
      subtitle={user?.email || 'Verified Listing Partner'}
      navItems={AGENT_NAV_ITEMS}
    >
      <div className="rounded-2xl border border-[#e3e8f0] bg-white p-6 space-y-5">
        <div>
          <h1 className="font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-[#0e1a2b]">
            Site Visit Requests
          </h1>
          <p className="mt-1 text-sm text-[#64748b]">
            Confirm, suggest an alternate time, reject, or mark scheduled property tours completed.
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : isError ? (
          <p className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
            {extractApiErrorMessage(error, 'Unable to load agent visit requests.')}
          </p>
        ) : !visits || visits.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#e3e8f0] bg-[#f6f8fc] p-10 text-center">
            <CalendarCheck className="mx-auto h-8 w-8 text-[#64748b]" />
            <p className="mt-2 font-[Plus_Jakarta_Sans] text-base font-bold text-[#0e1a2b]">
              No site visit requests yet
            </p>
            <p className="mt-1 text-sm text-[#64748b]">
              Customer site visit bookings for your listings will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {visits.map((visit) => {
              const isOpen =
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
                        <span className="font-[Plus_Jakarta_Sans] text-base font-bold text-[#0e1a2b]">
                          {visit.propertyCode} — {visit.propertyTitle}
                        </span>
                        <Badge variant={STATUS_VARIANTS[visit.status] || 'neutral'}>
                          {visit.status}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-[#475569]">
                        Customer: <strong>{visit.customerName}</strong> ({visit.customerEmail}
                        {visit.customerPhone ? ` • ${visit.customerPhone}` : ''})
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
                      <span className="font-semibold">Customer Note:</span> {visit.customerNotes}
                    </p>
                  )}

                  {isOpen && (
                    <div className="space-y-2 border-t border-[#e3e8f0] pt-3">
                      <Input
                        label="Agent Note (optional)"
                        value={notesById[visit.id] ?? visit.agentNotes ?? ''}
                        onChange={(e) =>
                          setNotesById((prev) => ({ ...prev, [visit.id]: e.target.value }))
                        }
                        placeholder="Meeting point, gate instructions, or reschedule reason..."
                      />

                      <div className="flex flex-wrap gap-2">
                        {(visit.status === 'REQUESTED' || visit.status === 'RESCHEDULED') && (
                          <Button
                            size="sm"
                            variant="accent"
                            loading={statusMutation.isPending}
                            onClick={() =>
                              statusMutation.mutate({ id: visit.id, status: 'CONFIRMED' })
                            }
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Confirm Visit
                          </Button>
                        )}
                        {visit.status === 'CONFIRMED' && (
                          <Button
                            size="sm"
                            variant="primary"
                            loading={statusMutation.isPending}
                            onClick={() =>
                              statusMutation.mutate({ id: visit.id, status: 'COMPLETED' })
                            }
                          >
                            Mark Completed
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setRescheduleTarget(visit);
                            setNewDate(visit.visitDate);
                            setNewSlotStart(visit.slotStart.slice(0, 5));
                            setReschedNote('');
                          }}
                        >
                          <CalendarClock className="h-3.5 w-3.5" />
                          Suggest Time
                        </Button>
                        {(visit.status === 'REQUESTED' || visit.status === 'RESCHEDULED') && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              statusMutation.mutate({ id: visit.id, status: 'REJECTED' })
                            }
                          >
                            <XCircle className="h-3.5 w-3.5 text-rose-600" />
                            Reject
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => cancelMutation.mutate(visit.id)}
                        >
                          Cancel
                        </Button>
                      </div>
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
          aria-label="Suggest alternate visit time"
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
              label="New Visit Date"
              type="date"
              min={todayIso}
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              required
            />
            <Input
              label="Start Time (HH:MM)"
              type="time"
              value={newSlotStart}
              onChange={(e) => setNewSlotStart(e.target.value)}
              required
            />
            <Input
              label="Message to Customer"
              value={reschedNote}
              onChange={(e) => setReschedNote(e.target.value)}
              placeholder="e.g. Available at 11:00 AM after morning inspection"
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setRescheduleTarget(null)}>
                Close
              </Button>
              <Button type="submit" variant="accent" loading={rescheduleMutation.isPending}>
                Update Time
              </Button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}

export function AgentAvailabilityPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const { data: serverRules, isLoading } = useQuery({
    queryKey: ['agent-availability'],
    queryFn: getAgentAvailability,
  });

  const [draftRules, setDraftRules] = useState<AvailabilityRule[] | null>(null);
  const rules = draftRules ?? serverRules ?? [];

  const saveMutation = useMutation({
    mutationFn: () => updateAgentAvailability(rules),
    onSuccess: (saved) => {
      setDraftRules(saved);
      queryClient.invalidateQueries({ queryKey: ['agent-availability'] });
      showToast('Weekly availability schedule updated.', 'success');
    },
    onError: (err) => {
      showToast(extractApiErrorMessage(err, 'Unable to update availability.'), 'error');
    },
  });

  function updateDay(dayOfWeek: number, patch: Partial<AvailabilityRule>) {
    const base = rules.map((r) =>
      r.dayOfWeek === dayOfWeek ? { ...r, ...patch } : r
    );
    setDraftRules(base);
  }

  return (
    <DashboardLayout
      title="Agent Workspace"
      subtitle={user?.email || 'Verified Listing Partner'}
      navItems={AGENT_NAV_ITEMS}
    >
      <div className="rounded-2xl border border-[#e3e8f0] bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-[#0e1a2b]">
              Availability Management
            </h1>
            <p className="mt-1 text-sm text-[#64748b]">
              Control your weekly working hours and slot duration for customer site visits.
            </p>
          </div>
          <Button
            variant="accent"
            loading={saveMutation.isPending}
            onClick={() => saveMutation.mutate()}
          >
            <Clock className="h-4 w-4" />
            Save Schedule
          </Button>
        </div>

        {isLoading ? (
          <Skeleton className="h-64 w-full" />
        ) : (
          <div className="space-y-3">
            {rules.map((rule) => (
              <div
                key={rule.dayOfWeek}
                className="grid items-center gap-3 rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-4 sm:grid-cols-5"
              >
                <div className="flex items-center gap-2">
                  <input
                    id={`day-${rule.dayOfWeek}`}
                    type="checkbox"
                    checked={rule.available}
                    onChange={(e) =>
                      updateDay(rule.dayOfWeek, { available: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#0f8b6d]"
                  />
                  <label
                    htmlFor={`day-${rule.dayOfWeek}`}
                    className="font-[Plus_Jakarta_Sans] text-sm font-bold text-[#0e1a2b]"
                  >
                    {DAY_NAMES[rule.dayOfWeek]}
                  </label>
                </div>

                <Input
                  label="Start"
                  type="time"
                  value={rule.startTime.slice(0, 5)}
                  disabled={!rule.available}
                  onChange={(e) =>
                    updateDay(rule.dayOfWeek, { startTime: e.target.value })
                  }
                />

                <Input
                  label="End"
                  type="time"
                  value={rule.endTime.slice(0, 5)}
                  disabled={!rule.available}
                  onChange={(e) =>
                    updateDay(rule.dayOfWeek, { endTime: e.target.value })
                  }
                />

                <Input
                  label="Slot (mins)"
                  type="number"
                  min={30}
                  max={120}
                  step={15}
                  value={rule.slotDurationMinutes}
                  disabled={!rule.available}
                  onChange={(e) =>
                    updateDay(rule.dayOfWeek, {
                      slotDurationMinutes: Number(e.target.value) || 60,
                    })
                  }
                />

                <div className="text-right text-xs font-semibold">
                  {rule.available ? (
                    <Badge variant="emerald">Accepting Visits</Badge>
                  ) : (
                    <Badge variant="neutral">Off Day</Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
