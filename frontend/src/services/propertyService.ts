import { apiClient, GATEWAY_ORIGIN } from './apiClient';
import type {
  PageResponse,
  PropertyDetailDto,
  PropertyImageDto,
  PropertyRequestDto,
} from '../types/property';

export function resolvePropertyImageUrl(imageUrl?: string | null): string {
  if (!imageUrl) {
    return 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=900&q=80';
  }
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
    return imageUrl;
  }
  return `${GATEWAY_ORIGIN}${imageUrl}`;
}

export async function listPublicProperties(
  page = 0,
  size = 12
): Promise<PageResponse<PropertyDetailDto>> {
  const res = await apiClient.get<PageResponse<PropertyDetailDto>>('/properties', {
    params: { page, size },
  });
  return res.data;
}

export async function getPropertyById(id: number | string): Promise<PropertyDetailDto> {
  const res = await apiClient.get<PropertyDetailDto>(`/properties/${id}`);
  return res.data;
}

export async function getMyAgentProperties(): Promise<PropertyDetailDto[]> {
  const res = await apiClient.get<PropertyDetailDto[]>('/properties/my');
  return res.data;
}

export async function createProperty(
  payload: PropertyRequestDto
): Promise<PropertyDetailDto> {
  const res = await apiClient.post<PropertyDetailDto>('/properties', payload);
  return res.data;
}

export async function updateProperty(
  id: number | string,
  payload: PropertyRequestDto
): Promise<PropertyDetailDto> {
  const res = await apiClient.put<PropertyDetailDto>(`/properties/${id}`, payload);
  return res.data;
}

export async function updatePropertyStatus(
  id: number | string,
  status: string,
  reason?: string
): Promise<PropertyDetailDto> {
  const res = await apiClient.patch<PropertyDetailDto>(`/properties/${id}/status`, {
    status,
    reason,
  });
  return res.data;
}

export async function archiveProperty(id: number | string): Promise<void> {
  await apiClient.delete(`/properties/${id}`);
}

export async function uploadPropertyImages(
  propertyId: number | string,
  files: File[],
  coverIndex = 0
): Promise<PropertyImageDto[]> {
  const formData = new FormData();
  files.forEach((file) => formData.append('files', file));
  formData.append('coverIndex', String(coverIndex));

  const res = await apiClient.post<PropertyImageDto[]>(
    `/properties/${propertyId}/images`,
    formData,
    {
      headers: { 'Content-Type': 'multipart/form-data' },
    }
  );
  return res.data;
}

export async function deletePropertyImage(
  propertyId: number | string,
  imageId: number
): Promise<void> {
  await apiClient.delete(`/properties/${propertyId}/images/${imageId}`);
}
