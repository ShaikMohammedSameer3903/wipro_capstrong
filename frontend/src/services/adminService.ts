import { apiClient } from './apiClient';
import type { EnquiryDto } from './enquiryService';
import type { NotificationItem } from './notificationService';
import type { PageResponse, PropertyDetailDto } from '../types/property';
import type { AgentProfileDto } from './userService';
import type { VisitAppointment } from './visitService';

export interface AdminUserSummary {
  id: number;
  username: string;
  email: string;
  phone: string | null;
  roles: string[];
  accountStatus: string;
  emailVerified: boolean;
  oauthProvider: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: number;
  userId: number | null;
  email: string | null;
  visitorId: string | null;
  eventType: string;
  riskLevel: string;
  details: string | null;
  createdAt: string;
}

export interface SystemSettings {
  siteName: string;
  supportEmail: string;
  requirePropertyApproval: boolean;
  maxImagesPerProperty: number;
  allowAgentRegistration: boolean;
  maintenanceMode: boolean;
  updatedAt?: string;
}

export interface PropertyCategory {
  id: number;
  code: string;
  name: string;
  description: string | null;
  displayOrder: number;
  active: boolean;
}

export interface PropertyAnalytics {
  totalProperties: number;
  activeCount: number;
  pendingApprovalCount: number;
  rejectedCount: number;
  soldOrRentedCount: number;
  byStatus: Record<string, number>;
  byCategory: Record<string, number>;
  byTransaction: Record<string, number>;
  byLocality: Record<string, number>;
}

export async function listAdminUsers(): Promise<AdminUserSummary[]> {
  const { data } = await apiClient.get<AdminUserSummary[]>('/auth/admin/users');
  return data;
}

export async function updateAdminUserStatus(
  id: number,
  status: 'ACTIVE' | 'SUSPENDED'
): Promise<AdminUserSummary> {
  const { data } = await apiClient.put<AdminUserSummary>(
    `/auth/admin/users/${id}/status`,
    { status }
  );
  return data;
}

export async function listAdminAgents(): Promise<AgentProfileDto[]> {
  const { data } = await apiClient.get<AgentProfileDto[]>('/admin/agents');
  return data;
}

export async function verifyAdminAgent(
  id: number,
  status: 'VERIFIED' | 'REJECTED'
): Promise<AgentProfileDto> {
  const { data } = await apiClient.put<AgentProfileDto>(
    `/admin/agents/${id}/verify`,
    { status }
  );
  return data;
}

export async function updateAdminAgentStatus(
  id: number,
  status: 'ACTIVE' | 'SUSPENDED'
): Promise<AgentProfileDto> {
  const { data } = await apiClient.put<AgentProfileDto>(
    `/admin/agents/${id}/status`,
    { status }
  );
  return data;
}

export async function listAdminProperties(
  status = 'ALL',
  page = 0,
  size = 20
): Promise<PageResponse<PropertyDetailDto>> {
  const { data } = await apiClient.get<PageResponse<PropertyDetailDto>>(
    '/admin/properties',
    { params: { status, page, size } }
  );
  return data;
}

export async function listPendingProperties(
  page = 0,
  size = 20
): Promise<PageResponse<PropertyDetailDto>> {
  const { data } = await apiClient.get<PageResponse<PropertyDetailDto>>(
    '/admin/properties/pending',
    { params: { page, size } }
  );
  return data;
}

export async function approveAdminProperty(id: number): Promise<PropertyDetailDto> {
  const { data } = await apiClient.put<PropertyDetailDto>(
    `/admin/properties/${id}/approve`
  );
  return data;
}

export async function rejectAdminProperty(
  id: number,
  reason: string
): Promise<PropertyDetailDto> {
  const { data } = await apiClient.put<PropertyDetailDto>(
    `/admin/properties/${id}/reject`,
    { reason }
  );
  return data;
}

export async function verifyPropertyDocument(
  propertyId: number,
  documentId: number,
  verificationStatus: 'VERIFIED' | 'REJECTED',
  remarks?: string
): Promise<void> {
  await apiClient.put(
    `/admin/properties/${propertyId}/documents/${documentId}/verify`,
    { verificationStatus, remarks }
  );
}

export async function getAdminPropertyAnalytics(): Promise<PropertyAnalytics> {
  const { data } = await apiClient.get<PropertyAnalytics>(
    '/admin/properties/analytics'
  );
  return data;
}

export async function listAdminEnquiries(): Promise<EnquiryDto[]> {
  const { data } = await apiClient.get<EnquiryDto[]>('/admin/enquiries');
  return data;
}

export async function listAdminVisits(): Promise<VisitAppointment[]> {
  const { data } = await apiClient.get<VisitAppointment[]>('/admin/visits');
  return data;
}

export async function listAdminCategories(): Promise<PropertyCategory[]> {
  const { data } = await apiClient.get<PropertyCategory[]>('/admin/categories');
  return data;
}

export async function createAdminCategory(payload: {
  code: string;
  name: string;
  description?: string;
  displayOrder?: number;
  active?: boolean;
}): Promise<PropertyCategory> {
  const { data } = await apiClient.post<PropertyCategory>(
    '/admin/categories',
    payload
  );
  return data;
}

export async function updateAdminCategory(
  id: number,
  payload: {
    code: string;
    name: string;
    description?: string;
    displayOrder?: number;
    active?: boolean;
  }
): Promise<PropertyCategory> {
  const { data } = await apiClient.put<PropertyCategory>(
    `/admin/categories/${id}`,
    payload
  );
  return data;
}

export async function deleteAdminCategory(id: number): Promise<void> {
  await apiClient.delete(`/admin/categories/${id}`);
}

export async function listAdminAuditLogs(): Promise<AuditLogEntry[]> {
  const { data } = await apiClient.get<AuditLogEntry[]>(
    '/auth/admin/audit-logs'
  );
  return data;
}

export async function listAdminNotifications(): Promise<NotificationItem[]> {
  const { data } = await apiClient.get<NotificationItem[]>(
    '/admin/notifications'
  );
  return data;
}

export async function getSystemSettings(): Promise<SystemSettings> {
  const { data } = await apiClient.get<SystemSettings>(
    '/auth/admin/settings'
  );
  return data;
}

export async function updateSystemSettings(
  settings: Omit<SystemSettings, 'updatedAt'>
): Promise<SystemSettings> {
  const { data } = await apiClient.put<SystemSettings>(
    '/auth/admin/settings',
    settings
  );
  return data;
}
