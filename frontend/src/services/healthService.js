import { apiClient } from './apiClient';

export const PLATFORM_SERVICES = [
    { id: 'api-gateway', label: 'API Gateway', port: 9000, endpoint: '/gateway/health' },
    { id: 'user-service', label: 'User Service', port: 9002, endpoint: '/users/health' },
    { id: 'property-service', label: 'Property Service', port: 9003, endpoint: '/properties/health' },
    { id: 'search-service', label: 'Search Service', port: 9004, endpoint: '/search/health' },
    { id: 'enquiry-service', label: 'Enquiry Service', port: 9005, endpoint: '/enquiries/health' },
    { id: 'visit-service', label: 'Visit Service', port: 9006, endpoint: '/visits/health' },
    { id: 'notification-service', label: 'Notification Service', port: 9007, endpoint: '/notifications/health' },
];

export async function fetchServiceHealth(endpoint) {
    const response = await apiClient.get(endpoint);
    return response.data;
}
