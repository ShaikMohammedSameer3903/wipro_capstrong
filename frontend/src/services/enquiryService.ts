import { apiClient } from './apiClient';

export interface EnquiryResponseDto {
  id: number;
  responderId: number;
  responderName: string;
  responderRole: string;
  responseText: string;
  createdAt: string;
}

export interface EnquiryDto {
  id: number;
  propertyId: number;
  propertyCode: string;
  propertyTitle: string;
  customerId: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  agentId: number;
  agentName: string;
  message: string;
  status: 'NEW' | 'CONTACTED' | 'IN_PROGRESS' | 'CLOSED' | 'CANCELLED';
  createdAt: string;
  updatedAt: string;
  responses: EnquiryResponseDto[];
}

export async function submitEnquiry(payload: {
  propertyId: number;
  propertyCode: string;
  propertyTitle: string;
  agentId: number;
  agentName: string;
  agentEmail?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  message: string;
  idempotencyKey?: string;
}): Promise<EnquiryDto> {
  const res = await apiClient.post<EnquiryDto>('/enquiries', payload);
  return res.data;
}

export async function getMyEnquiries(): Promise<EnquiryDto[]> {
  const res = await apiClient.get<EnquiryDto[]>('/enquiries/my');
  return res.data;
}

export async function getAgentEnquiries(): Promise<EnquiryDto[]> {
  const res = await apiClient.get<EnquiryDto[]>('/agent/enquiries');
  return res.data;
}

export async function updateEnquiryStatus(
  id: number,
  status: string,
  responseText?: string
): Promise<EnquiryDto> {
  const res = await apiClient.put<EnquiryDto>(`/enquiries/${id}/status`, {
    status,
    responseText,
  });
  return res.data;
}

export async function addEnquiryReply(
  id: number,
  responseText: string
): Promise<EnquiryDto> {
  const res = await apiClient.post<EnquiryDto>(`/enquiries/${id}/responses`, {
    responseText,
  });
  return res.data;
}
