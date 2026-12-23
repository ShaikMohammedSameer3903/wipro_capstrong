import { apiClient } from './apiClient';

export interface CustomerProfileDto {
  id: number;
  userId: number;
  fullName: string;
  email: string;
  phone?: string | null;
  preferredCity?: string | null;
  preferredLocality?: string | null;
  profileImageUrl?: string | null;
  accountStatus: string;
}

export interface AgentProfileDto {
  id: number;
  userId: number;
  fullName: string;
  email: string;
  phone?: string | null;
  agencyName?: string | null;
  reraRegistrationNumber?: string | null;
  experienceYears: number;
  city: string;
  primaryLocality?: string | null;
  bio?: string | null;
  profileImageUrl?: string | null;
  verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';
  verificationDocumentUrl?: string | null;
  accountStatus: string;
}

export interface FavouriteDto {
  id: number;
  propertyId: number;
  propertyCode: string;
  propertyTitle: string;
  category: string;
  transactionType: string;
  price: number;
  city: string;
  locality: string;
  coverImageUrl?: string | null;
  createdAt: string;
}

export interface ComparisonDto {
  id: number;
  propertyId: number;
  propertyCode: string;
  propertyTitle: string;
  category: string;
  transactionType: string;
  price: number;
  city: string;
  locality: string;
  bedrooms?: number | null;
  bathrooms?: number | null;
  areaDisplay?: string | null;
  verificationStatus: string;
  coverImageUrl?: string | null;
  createdAt: string;
}

export async function getCustomerProfile(): Promise<CustomerProfileDto> {
  const res = await apiClient.get<CustomerProfileDto>('/users/me');
  return res.data;
}

export async function updateCustomerProfile(
  payload: Partial<CustomerProfileDto>
): Promise<CustomerProfileDto> {
  const res = await apiClient.put<CustomerProfileDto>('/users/me', payload);
  return res.data;
}

export async function getMyAgentProfile(): Promise<AgentProfileDto> {
  const res = await apiClient.get<AgentProfileDto>('/users/agent-profile');
  return res.data;
}

export async function updateMyAgentProfile(
  payload: Partial<AgentProfileDto>
): Promise<AgentProfileDto> {
  const res = await apiClient.put<AgentProfileDto>('/users/agent-profile', payload);
  return res.data;
}

export async function listVerifiedAgents(): Promise<AgentProfileDto[]> {
  const res = await apiClient.get<AgentProfileDto[]>('/agents');
  return res.data;
}

export async function getAgentById(id: number | string): Promise<AgentProfileDto> {
  const res = await apiClient.get<AgentProfileDto>(`/agents/${id}`);
  return res.data;
}

export async function listFavourites(): Promise<FavouriteDto[]> {
  const res = await apiClient.get<FavouriteDto[]>('/users/favourites');
  return res.data;
}

export async function addFavourite(payload: {
  propertyId: number;
  propertyCode: string;
  propertyTitle: string;
  category: string;
  transactionType: string;
  price: number;
  city: string;
  locality: string;
  coverImageUrl?: string | null;
}): Promise<FavouriteDto> {
  const res = await apiClient.post<FavouriteDto>('/users/favourites', payload);
  return res.data;
}

export async function removeFavourite(propertyId: number): Promise<void> {
  await apiClient.delete(`/users/favourites/${propertyId}`);
}

export async function listComparisons(): Promise<ComparisonDto[]> {
  const res = await apiClient.get<ComparisonDto[]>('/users/comparisons');
  return res.data;
}

export async function addComparison(payload: {
  propertyId: number;
  propertyCode: string;
  propertyTitle: string;
  category: string;
  transactionType: string;
  price: number;
  city: string;
  locality: string;
  bedrooms?: number | null;
  bathrooms?: number | null;
  areaDisplay?: string | null;
  verificationStatus?: string;
  coverImageUrl?: string | null;
}): Promise<ComparisonDto> {
  const res = await apiClient.post<ComparisonDto>('/users/comparisons', payload);
  return res.data;
}

export async function removeComparison(propertyId: number): Promise<void> {
  await apiClient.delete(`/users/comparisons/${propertyId}`);
}
