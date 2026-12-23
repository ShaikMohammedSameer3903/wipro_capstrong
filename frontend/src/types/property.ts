export type PropertyCategory =
  | 'APARTMENT'
  | 'INDEPENDENT_HOUSE'
  | 'VILLA'
  | 'RESIDENTIAL_PLOT'
  | 'COMMERCIAL_PROPERTY'
  | 'AGRICULTURAL_LAND';

export type TransactionType = 'BUY' | 'RENT' | 'LEASE';

export type PropertyStatus =
  | 'DRAFT'
  | 'PENDING_APPROVAL'
  | 'ACTIVE'
  | 'RESERVED'
  | 'SOLD'
  | 'RENTED'
  | 'REJECTED'
  | 'ARCHIVED';

export type VerificationStatus =
  | 'NOT_UPLOADED'
  | 'PENDING_VERIFICATION'
  | 'VERIFIED'
  | 'REJECTED'
  | 'UNVERIFIED'
  | 'NOT_APPLICABLE';

export type AreaUnit = 'SQ_FT' | 'SQ_YARDS' | 'SQ_METRES' | 'ACRES' | 'CENTS';

export interface PropertyImageDto {
  id: number;
  imageUrl: string;
  fileName: string;
  cover: boolean;
  displayOrder: number;
}

export interface PropertyMeasurementDto {
  displayUnit: AreaUnit;
  carpetArea?: number | null;
  builtUpArea?: number | null;
  superBuiltUpArea?: number | null;
  balconyArea?: number | null;
  plotArea?: number | null;
  plotLength?: number | null;
  plotWidth?: number | null;
  normalizedSqft?: number | null;
}

export interface PropertyDocumentDto {
  id?: number;
  documentType: string;
  documentName: string;
  uploaded: boolean;
  fileUrl?: string | null;
  verificationStatus: VerificationStatus;
  verificationDate?: string | null;
  verifiedBy?: string | null;
  remarks?: string | null;
}

export interface OwnershipRecordDto {
  ownershipHistoryAvailable: boolean;
  newlyDeveloped: boolean;
  previousTransfersCount?: number | null;
  previousOwnershipPeriod?: string | null;
  lastTransferDate?: string | null;
  developerName?: string | null;
  landOwnershipInfo?: string | null;
  titleStatus?: string | null;
  approvals?: string | null;
  documentaryVerificationStatus?: string;
  currentOwnershipStatus?: string;
  redactedSummary?: string | null;
}

export interface PropertyDetailDto {
  id: number;
  propertyCode: string;
  agentId: number;
  agentName: string;
  agentEmail: string;
  agentVerified: boolean;
  title: string;
  description: string;
  category: PropertyCategory;
  transactionType: TransactionType;
  status: PropertyStatus;
  verificationStatus: VerificationStatus;
  price: number;
  negotiable: boolean;
  propertyCondition?: string | null;
  furnishingStatus?: string | null;
  stateName: string;
  district: string;
  city: string;
  locality: string;
  fullAddress: string;
  pinCode: string;
  latitude?: number | null;
  longitude?: number | null;
  bedrooms?: number | null;
  bathrooms?: number | null;
  balconies?: number | null;
  floorNumber?: number | null;
  totalFloors?: number | null;
  parking?: string | null;
  facingDirection?: string | null;
  propertyAge?: string | null;
  societyName?: string | null;
  maintenanceCharges?: number | null;
  monthlyRent?: number | null;
  securityDeposit?: number | null;
  leaseDurationMonths?: number | null;
  availableFrom?: string | null;
  liftAvailable: boolean;
  waterSupply?: string | null;
  securityAvailable: boolean;
  surveyNumber?: string | null;
  landClassification?: string | null;
  roadAccess?: string | null;
  roadWidthFt?: number | null;
  landUse?: string | null;
  boundaryDetails?: string | null;
  nearbyInfrastructure?: string | null;
  nearbySchools?: string | null;
  nearbyHospitals?: string | null;
  nearbyTransport?: string | null;
  nearbyShopping?: string | null;
  featured: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
  images: PropertyImageDto[];
  amenities: string[];
  measurement?: PropertyMeasurementDto | null;
  documents: PropertyDocumentDto[];
  ownershipRecord?: OwnershipRecordDto | null;
}

export interface PropertyRequestDto {
  title: string;
  description: string;
  category: PropertyCategory;
  transactionType: TransactionType;
  price: number;
  negotiable: boolean;
  propertyCondition?: string;
  furnishingStatus?: string;
  stateName: string;
  district: string;
  city: string;
  locality: string;
  fullAddress: string;
  pinCode: string;
  latitude?: number | null;
  longitude?: number | null;
  bedrooms?: number | null;
  bathrooms?: number | null;
  balconies?: number | null;
  floorNumber?: number | null;
  totalFloors?: number | null;
  parking?: string;
  facingDirection?: string;
  propertyAge?: string;
  societyName?: string;
  maintenanceCharges?: number | null;
  monthlyRent?: number | null;
  securityDeposit?: number | null;
  leaseDurationMonths?: number | null;
  availableFrom?: string | null;
  liftAvailable: boolean;
  waterSupply?: string;
  securityAvailable: boolean;
  surveyNumber?: string;
  landClassification?: string;
  roadAccess?: string;
  roadWidthFt?: number | null;
  landUse?: string;
  boundaryDetails?: string;
  nearbyInfrastructure?: string;
  nearbySchools?: string;
  nearbyHospitals?: string;
  nearbyTransport?: string;
  nearbyShopping?: string;
  amenities: string[];
  measurement?: PropertyMeasurementDto;
  ownershipRecord?: OwnershipRecordDto;
  documents?: PropertyDocumentDto[];
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface PropertySummary {
  id: number;
  title: string;
  category: PropertyCategory;
  transactionType: TransactionType;
  priceInr: number;
  priceLabel: string;
  city: string;
  locality: string;
  bedrooms?: number;
  bathrooms?: number;
  areaValue: number;
  areaUnit: string;
  verificationStatus: VerificationStatus;
  furnishing?: string;
  coverImageUrl: string;
  agentName: string;
  agentVerified: boolean;
  isFeatured?: boolean;
}

export interface VerifiedAgentSummary {
  id: number;
  name: string;
  agencyName: string;
  locality: string;
  experienceYears: number;
  activeListings: number;
  verified: boolean;
  avatarUrl: string;
}
