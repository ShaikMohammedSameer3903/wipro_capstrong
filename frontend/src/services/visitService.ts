import { apiClient } from './apiClient';

export type VisitStatus =
  | 'REQUESTED'
  | 'CONFIRMED'
  | 'RESCHEDULED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'REJECTED';

export interface VisitAppointment {
  id: number;
  propertyId: number;
  propertyCode: string;
  propertyTitle: string;
  propertyCity: string | null;
  propertyLocality: string | null;
  customerId: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string | null;
  agentId: number;
  agentName: string;
  agentEmail: string | null;
  visitDate: string;
  slotStart: string;
  slotEnd: string;
  status: VisitStatus;
  customerNotes: string | null;
  agentNotes: string | null;
  cancellationReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TimeSlot {
  startTime: string;
  endTime: string;
  available: boolean;
  reason: string | null;
}

export interface AvailabilityRule {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  slotDurationMinutes: number;
  available: boolean;
}

export interface ScheduleVisitPayload {
  propertyId: number;
  propertyCode: string;
  propertyTitle: string;
  propertyCity?: string | null;
  propertyLocality?: string | null;
  agentId: number;
  agentName: string;
  agentEmail?: string | null;
  customerName?: string;
  customerPhone?: string;
  visitDate: string;
  slotStart: string;
  customerNotes?: string;
  idempotencyKey?: string;
}

export async function getAvailableSlots(
  agentId: number,
  propertyId: number,
  date: string
): Promise<TimeSlot[]> {
  const { data } = await apiClient.get<TimeSlot[]>('/visits/slots', {
    params: { agentId, propertyId, date },
  });
  return data;
}

export async function scheduleVisit(
  payload: ScheduleVisitPayload
): Promise<VisitAppointment> {
  const { data } = await apiClient.post<VisitAppointment>('/visits', payload);
  return data;
}

export async function getMyVisits(): Promise<VisitAppointment[]> {
  const { data } = await apiClient.get<VisitAppointment[]>('/visits/my');
  return data;
}

export async function getAgentVisits(): Promise<VisitAppointment[]> {
  const { data } = await apiClient.get<VisitAppointment[]>('/agent/visits');
  return data;
}

export async function updateVisitStatus(
  id: number,
  status: 'CONFIRMED' | 'REJECTED' | 'COMPLETED',
  agentNotes?: string
): Promise<VisitAppointment> {
  const { data } = await apiClient.put<VisitAppointment>(`/visits/${id}/status`, {
    status,
    agentNotes,
  });
  return data;
}

export async function rescheduleVisit(
  id: number,
  visitDate: string,
  slotStart: string,
  notes?: string
): Promise<VisitAppointment> {
  const { data } = await apiClient.put<VisitAppointment>(`/visits/${id}/reschedule`, {
    visitDate,
    slotStart,
    notes,
  });
  return data;
}

export async function cancelVisit(
  id: number,
  reason?: string
): Promise<VisitAppointment> {
  const { data } = await apiClient.put<VisitAppointment>(`/visits/${id}/cancel`, {
    reason,
  });
  return data;
}

export async function getAgentAvailability(): Promise<AvailabilityRule[]> {
  const { data } = await apiClient.get<AvailabilityRule[]>('/agent/availability');
  return data;
}

export async function updateAgentAvailability(
  rules: AvailabilityRule[]
): Promise<AvailabilityRule[]> {
  const { data } = await apiClient.put<AvailabilityRule[]>('/agent/availability', {
    rules,
  });
  return data;
}
