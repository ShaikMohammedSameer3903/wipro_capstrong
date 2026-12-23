import { apiClient, GATEWAY_ORIGIN } from './apiClient';

export function resolvePropertyImageUrl(imageUrl) {
    if (!imageUrl) {
        return 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=900&q=80';
    }
    if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
        return imageUrl;
    }
    return `${GATEWAY_ORIGIN}${imageUrl}`;
}

export async function listPublicProperties(page = 0, size = 12) {
    const res = await apiClient.get('/properties', {
        params: { page, size },
    });
    return res.data;
}

export async function getPropertyById(id) {
    const res = await apiClient.get(`/properties/${id}`);
    return res.data;
}

export async function getMyAgentProperties() {
    const res = await apiClient.get('/properties/my');
    return res.data;
}

export async function createProperty(payload) {
    const res = await apiClient.post('/properties', payload);
    return res.data;
}

export async function updateProperty(id, payload) {
    const res = await apiClient.put(`/properties/${id}`, payload);
    return res.data;
}

export async function updatePropertyStatus(id, status, reason) {
    const res = await apiClient.patch(`/properties/${id}/status`, {
        status,
        reason,
    });
    return res.data;
}

export async function archiveProperty(id) {
    await apiClient.delete(`/properties/${id}`);
}

export async function uploadPropertyImages(propertyId, files, coverIndex = 0) {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));
    formData.append('coverIndex', String(coverIndex));

    const res = await apiClient.post(`/properties/${propertyId}/images`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
}

export async function deletePropertyImage(propertyId, imageId) {
    await apiClient.delete(`/properties/${propertyId}/images/${imageId}`);
}

export async function analyzeHomeFitPortfolio(payload) {
    const res = await apiClient.post('/properties/homefit-360', payload);
    return res.data;
}

export async function analyzePropertyHomeFit(propertyId, payload) {
    const res = await apiClient.post(`/properties/${propertyId}/homefit-360`, payload);
    return res.data;
}
