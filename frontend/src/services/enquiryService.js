import { apiClient } from './apiClient';

export async function submitEnquiry(payload) {
    const res = await apiClient.post('/enquiries', payload);
    return res.data;
}

export async function getMyEnquiries() {
    const res = await apiClient.get('/enquiries/my');
    return res.data;
}

export async function getAgentEnquiries() {
    const res = await apiClient.get('/agent/enquiries');
    return res.data;
}

export async function updateEnquiryStatus(id, status, responseText) {
    const res = await apiClient.put(`/enquiries/${id}/status`, {
        status,
        responseText,
    });
    return res.data;
}

export async function addEnquiryReply(id, responseText) {
    const res = await apiClient.post(`/enquiries/${id}/responses`, {
        responseText,
    });
    return res.data;
}
