import { apiClient } from './apiClient';
import type { ServiceHealthStatus } from '../types/api';

export interface PlatformServiceCheck {
  id: string;
  label: string;
  port: number;
  endpoint: string;
}

export const PLATFORM_SERVICES: PlatformServiceCheck[] = [
  { id: 'api-gateway', label: 'API Gateway', port: 9000, endpoint: '/gateway/health' },
  { id: 'user-service', label: 'User Service', port: 9002, endpoint: '/users/health' },
  { id: 'property-service', label: 'Property Service', port: 9003, endpoint: '/properties/health' },
  { id: 'search-service', label: 'Search Service', port: 9004, endpoint: '/search/health' },
  { id: 'enquiry-service', label: 'Enquiry Service', port: 9005, endpoint: '/enquiries/health' },
  { id: 'visit-service', label: 'Visit Service', port: 9006, endpoint: '/visits/health' },
  { id: 'notification-service', label: 'Notification Service', port: 9007, endpoint: '/notifications/health' },
];

export async function fetchServiceHealth(endpoint: string): Promise<ServiceHealthStatus> {
  const response = await apiClient.get<ServiceHealthStatus>(endpoint);
  return response.data;
}
