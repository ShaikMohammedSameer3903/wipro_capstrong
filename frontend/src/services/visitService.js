import { apiClient } from './apiClient';

export async function getAvailableSlots(agentId, propertyId, date) {
    const { data } = await apiClient.get('/visits/slots', {
        params: { agentId, propertyId, date },
    });
    return data;
}

export async function scheduleVisit(payload) {
    const { data } = await apiClient.post('/visits', payload);
    return data;
}

export async function getMyVisits() {
    const { data } = await apiClient.get('/visits/my');
    return data;
}

export async function getAgentVisits() {
    const { data } = await apiClient.get('/agent/visits');
    return data;
}

export async function updateVisitStatus(id, status, agentNotes) {
    const { data } = await apiClient.put(`/visits/${id}/status`, {
        status,
        agentNotes,
    });
    return data;
}

export async function rescheduleVisit(id, visitDate, slotStart, notes) {
    const { data } = await apiClient.put(`/visits/${id}/reschedule`, {
        visitDate,
        slotStart,
        notes,
    });
    return data;
}

export async function cancelVisit(id, reason) {
    const { data } = await apiClient.put(`/visits/${id}/cancel`, {
        reason,
    });
    return data;
}

export async function getAgentAvailability() {
    const { data } = await apiClient.get('/agent/availability');
    return data;
}

export async function updateAgentAvailability(rules) {
    const { data } = await apiClient.put('/agent/availability', {
        rules,
    });
    return data;
}
