import { apiClient } from './apiClient';

export async function getCustomerProfile() {
    const res = await apiClient.get('/users/me');
    return res.data;
}

export async function updateCustomerProfile(payload) {
    const res = await apiClient.put('/users/me', payload);
    return res.data;
}

export async function getMyAgentProfile() {
    const res = await apiClient.get('/users/agent-profile');
    return res.data;
}

export async function updateMyAgentProfile(payload) {
    const res = await apiClient.put('/users/agent-profile', payload);
    return res.data;
}

export async function listVerifiedAgents() {
    const res = await apiClient.get('/agents');
    return res.data;
}

export async function getAgentById(id) {
    const res = await apiClient.get(`/agents/${id}`);
    return res.data;
}

export async function listFavourites() {
    const res = await apiClient.get('/users/favourites');
    return res.data;
}

export async function addFavourite(payload) {
    const res = await apiClient.post('/users/favourites', payload);
    return res.data;
}

export async function removeFavourite(propertyId) {
    await apiClient.delete(`/users/favourites/${propertyId}`);
}

export async function listComparisons() {
    const res = await apiClient.get('/users/comparisons');
    return res.data;
}

export async function addComparison(payload) {
    const res = await apiClient.post('/users/comparisons', payload);
    return res.data;
}

export async function removeComparison(propertyId) {
    await apiClient.delete(`/users/comparisons/${propertyId}`);
}
