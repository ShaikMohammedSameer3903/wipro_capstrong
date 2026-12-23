export type UserRole = 'CUSTOMER' | 'AGENT' | 'ADMIN';

export interface ServiceHealthStatus {
  service: string;
  status: string;
  database?: string;
  timestamp: string;
}

export interface ApiErrorResponse {
  status: number;
  error: string;
  message: string;
  details?: string[];
  timestamp?: string;
}
