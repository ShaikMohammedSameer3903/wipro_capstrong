import { apiClient } from './apiClient';
import { resolvePropertyImageUrl } from './propertyService';
import type {
  AreaUnit,
  PageResponse,
  PropertyDetailDto,
  PropertySummary,
} from '../types/property';

export interface SearchFilters {
  city?: string;
  locality?: string;
  transactionType?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  bathrooms?: number;
  minAreaSqft?: number;
  maxAreaSqft?: number;
  furnishing?: string;
  propertyAge?: string;
  verifiedOnly?: boolean;
  sort?: string;
  page?: number;
  size?: number;
}

const UNIT_LABELS: Record<AreaUnit, string> = {
  SQ_FT: 'sq.ft.',
  SQ_YARDS: 'sq. yards',
  SQ_METRES: 'sq.m.',
  ACRES: 'acres',
  CENTS: 'cents',
};

export function formatAreaUnitLabel(unit?: AreaUnit | string | null): string {
  if (!unit) return 'sq.ft.';
  return UNIT_LABELS[unit as AreaUnit] || unit;
}

export function formatInrPrice(price: number, transactionType: string): string {
  if (transactionType === 'RENT' || transactionType === 'LEASE') {
    return `₹${Number(price).toLocaleString('en-IN')} / mo`;
  }
  if (price >= 10_000_000) {
    return `₹${(price / 10_000_000).toFixed(2)} Cr`;
  }
  if (price >= 100_000) {
    return `₹${(price / 100_000).toFixed(1)} Lakh`;
  }
  return `₹${Number(price).toLocaleString('en-IN')}`;
}

export function toPropertySummary(dto: PropertyDetailDto): PropertySummary {
  const m = dto.measurement;
  const primaryArea =
    m?.superBuiltUpArea ??
    m?.builtUpArea ??
    m?.carpetArea ??
    m?.plotArea ??
    0;
  const coverImage =
    dto.images?.find((img) => img.cover)?.imageUrl || dto.images?.[0]?.imageUrl;

  return {
    id: dto.id,
    title: dto.title,
    category: dto.category,
    transactionType: dto.transactionType,
    priceInr: Number(dto.price),
    priceLabel: formatInrPrice(Number(dto.price), dto.transactionType),
    city: dto.city,
    locality: dto.locality,
    bedrooms: dto.bedrooms ?? undefined,
    bathrooms: dto.bathrooms ?? undefined,
    areaValue: Number(primaryArea),
    areaUnit: formatAreaUnitLabel(m?.displayUnit),
    verificationStatus: dto.verificationStatus,
    furnishing: dto.furnishingStatus ?? undefined,
    coverImageUrl: resolvePropertyImageUrl(coverImage),
    agentName: dto.agentName,
    agentVerified: dto.agentVerified,
    isFeatured: dto.featured,
  };
}

export async function searchProperties(
  filters: SearchFilters
): Promise<PageResponse<PropertyDetailDto>> {
  const res = await apiClient.get<PageResponse<PropertyDetailDto>>('/search', {
    params: {
      ...filters,
      verifiedOnly: filters.verifiedOnly ? true : undefined,
    },
  });
  return res.data;
}
