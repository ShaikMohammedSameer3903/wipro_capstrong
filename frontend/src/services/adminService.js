import { apiClient } from './apiClient';

export async function listAdminUsers() {
    const { data } = await apiClient.get('/auth/admin/users');
    return data;
}

export async function updateAdminUserStatus(id, status) {
    const { data } = await apiClient.put(`/auth/admin/users/${id}/status`, { status });
    return data;
}

export async function listAdminAgents() {
    const { data } = await apiClient.get('/admin/agents');
    return data;
}

export async function verifyAdminAgent(id, status) {
    const { data } = await apiClient.put(`/admin/agents/${id}/verify`, { status });
    return data;
}

export async function updateAdminAgentStatus(id, status) {
    const { data } = await apiClient.put(`/admin/agents/${id}/status`, { status });
    return data;
}

export async function listAdminProperties(status = 'ALL', page = 0, size = 20) {
    const { data } = await apiClient.get('/admin/properties', { params: { status, page, size } });
    return data;
}

export async function listPendingProperties(page = 0, size = 20) {
    const { data } = await apiClient.get('/admin/properties/pending', { params: { page, size } });
    return data;
}

export async function approveAdminProperty(id) {
    const { data } = await apiClient.put(`/admin/properties/${id}/approve`);
    return data;
}

export async function rejectAdminProperty(id, reason) {
    const { data } = await apiClient.put(`/admin/properties/${id}/reject`, { reason });
    return data;
}

export async function verifyPropertyDocument(propertyId, documentId, verificationStatus, remarks) {
    await apiClient.put(`/admin/properties/${propertyId}/documents/${documentId}/verify`, { verificationStatus, remarks });
}

export async function getAdminPropertyAnalytics() {
    const { data } = await apiClient.get('/admin/properties/analytics');
    return data;
}

export async function listAdminEnquiries() {
    const { data } = await apiClient.get('/admin/enquiries');
    return data;
}

export async function listAdminVisits() {
    const { data } = await apiClient.get('/admin/visits');
    return data;
}

export async function listAdminCategories() {
    const { data } = await apiClient.get('/admin/categories');
    return data;
}

export async function createAdminCategory(payload) {
    const { data } = await apiClient.post('/admin/categories', payload);
    return data;
}

export async function updateAdminCategory(id, payload) {
    const { data } = await apiClient.put(`/admin/categories/${id}`, payload);
    return data;
}

export async function deleteAdminCategory(id) {
    await apiClient.delete(`/admin/categories/${id}`);
}

export async function listAdminAuditLogs() {
    const { data } = await apiClient.get('/auth/admin/audit-logs');
    return data;
}

export async function listAdminNotifications() {
    const { data } = await apiClient.get('/admin/notifications');
    return data;
}

export async function getSystemSettings() {
    const { data } = await apiClient.get('/auth/admin/settings');
    return data;
}

export async function updateSystemSettings(settings) {
    const { data } = await apiClient.put('/auth/admin/settings', settings);
    return data;
}
