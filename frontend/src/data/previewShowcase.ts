import type { PropertySummary, VerifiedAgentSummary } from '../types/property';

/**
 * Phase 2 UI showcase dataset for Vijayawada, Andhra Pradesh.
 * In Phases 4 and 5, PropertyCard feeds directly from property-service and search-service APIs.
 */
export const PREVIEW_PROPERTIES: PropertySummary[] = [
  {
    id: 101,
    title: 'Skyline Residency 2BHK Apartment',
    category: 'APARTMENT',
    transactionType: 'BUY',
    priceInr: 4850000,
    priceLabel: '₹48.5 Lakh',
    city: 'Vijayawada',
    locality: 'Benz Circle',
    bedrooms: 2,
    bathrooms: 2,
    areaValue: 1180,
    areaUnit: 'sq.ft.',
    verificationStatus: 'VERIFIED',
    furnishing: 'Semi-Furnished',
    coverImageUrl:
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=900&q=80',
    agentName: 'Ramesh Babu K.',
    agentVerified: true,
    isFeatured: true,
  },
  {
    id: 102,
    title: 'Greenfield Enclave 3BHK Corner Flat',
    category: 'APARTMENT',
    transactionType: 'BUY',
    priceInr: 6900000,
    priceLabel: '₹69.0 Lakh',
    city: 'Vijayawada',
    locality: 'Patamata',
    bedrooms: 3,
    bathrooms: 3,
    areaValue: 1620,
    areaUnit: 'sq.ft.',
    verificationStatus: 'VERIFIED',
    furnishing: 'Fully Furnished',
    coverImageUrl:
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=80',
    agentName: 'Srilakshmi Devi M.',
    agentVerified: true,
    isFeatured: true,
  },
  {
    id: 103,
    title: 'Palm Grove Duplex Independent House',
    category: 'INDEPENDENT_HOUSE',
    transactionType: 'BUY',
    priceInr: 9500000,
    priceLabel: '₹95.0 Lakh',
    city: 'Vijayawada',
    locality: 'Poranki',
    bedrooms: 3,
    bathrooms: 3,
    areaValue: 2100,
    areaUnit: 'sq.ft.',
    verificationStatus: 'PENDING_VERIFICATION',
    furnishing: 'Semi-Furnished',
    coverImageUrl:
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=80',
    agentName: 'Venkateswara Rao P.',
    agentVerified: true,
    isFeatured: true,
  },
  {
    id: 104,
    title: 'Krishna Crest 2BHK Rental Apartment',
    category: 'APARTMENT',
    transactionType: 'RENT',
    priceInr: 18500,
    priceLabel: '₹18,500 / mo',
    city: 'Vijayawada',
    locality: 'Moghalrajpuram',
    bedrooms: 2,
    bathrooms: 2,
    areaValue: 1080,
    areaUnit: 'sq.ft.',
    verificationStatus: 'VERIFIED',
    furnishing: 'Semi-Furnished',
    coverImageUrl:
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80',
    agentName: 'Ramesh Babu K.',
    agentVerified: true,
  },
  {
    id: 105,
    title: 'Lakeview Gated Community Villa',
    category: 'VILLA',
    transactionType: 'BUY',
    priceInr: 14500000,
    priceLabel: '₹1.45 Cr',
    city: 'Vijayawada',
    locality: 'Kanuru',
    bedrooms: 4,
    bathrooms: 4,
    areaValue: 2850,
    areaUnit: 'sq.ft.',
    verificationStatus: 'VERIFIED',
    furnishing: 'Unfurnished',
    coverImageUrl:
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=900&q=80',
    agentName: 'Anitha Chowdary N.',
    agentVerified: true,
  },
  {
    id: 106,
    title: 'CRDA Approved East-Facing Residential Plot',
    category: 'RESIDENTIAL_PLOT',
    transactionType: 'BUY',
    priceInr: 4200000,
    priceLabel: '₹42.0 Lakh',
    city: 'Vijayawada',
    locality: 'Gannavaram',
    areaValue: 200,
    areaUnit: 'sq. yards',
    verificationStatus: 'VERIFIED',
    coverImageUrl:
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=80',
    agentName: 'Venkateswara Rao P.',
    agentVerified: true,
  },
  {
    id: 107,
    title: 'Governorpet High-Street Commercial Suite',
    category: 'COMMERCIAL_PROPERTY',
    transactionType: 'RENT',
    priceInr: 42000,
    priceLabel: '₹42,000 / mo',
    city: 'Vijayawada',
    locality: 'Governorpet',
    bathrooms: 2,
    areaValue: 1450,
    areaUnit: 'sq.ft.',
    verificationStatus: 'PENDING_VERIFICATION',
    furnishing: 'Warm Shell',
    coverImageUrl:
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=80',
    agentName: 'Srilakshmi Devi M.',
    agentVerified: true,
  },
];

export const POPULAR_VIJAYAWADA_LOCATIONS = [
  { name: 'Benz Circle', listingsCount: 28, highlight: 'Central Transit & IT Hub' },
  { name: 'Patamata', listingsCount: 21, highlight: 'Established Residential Zone' },
  { name: 'Poranki', listingsCount: 19, highlight: 'Spacious Villas & Plots' },
  { name: 'Kanuru', listingsCount: 16, highlight: 'Gated Communities & Colleges' },
  { name: 'Moghalrajpuram', listingsCount: 14, highlight: 'Prime City Apartments' },
  { name: 'Gannavaram', listingsCount: 18, highlight: 'Airport Corridor Growth' },
];

export const PREVIEW_AGENTS: VerifiedAgentSummary[] = [
  {
    id: 1,
    name: 'Ramesh Babu Koneru',
    agencyName: 'Amaravati Prime Realty',
    locality: 'Benz Circle, Vijayawada',
    experienceYears: 9,
    activeListings: 14,
    verified: true,
    avatarUrl:
      'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80',
  },
  {
    id: 2,
    name: 'Srilakshmi Devi Mandala',
    agencyName: 'Krishna Horizon Estates',
    locality: 'Patamata, Vijayawada',
    experienceYears: 7,
    activeListings: 11,
    verified: true,
    avatarUrl:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
  },
  {
    id: 3,
    name: 'Venkateswara Rao P.',
    agencyName: 'Godavari & Krishna Lands',
    locality: 'Poranki & Gannavaram',
    experienceYears: 12,
    activeListings: 18,
    verified: true,
    avatarUrl:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
  },
  {
    id: 4,
    name: 'Anitha Chowdary N.',
    agencyName: 'Villas & Crest Advisors',
    locality: 'Kanuru, Vijayawada',
    experienceYears: 6,
    activeListings: 9,
    verified: true,
    avatarUrl:
      'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80',
  },
];

export const TESTIMONIALS = [
  {
    id: 1,
    name: 'Karthik & Swathi V.',
    location: 'Bought 2BHK Apartment in Benz Circle',
    quote:
      'Seeing exact carpet vs. super built-up measurements and document status upfront saved us weeks of back-and-forth before scheduling our site visit.',
  },
  {
    id: 2,
    name: 'Prasad Rao T.',
    location: 'Purchased Plot in Gannavaram',
    quote:
      'The ownership history clarity and CRDA layout documentation checklist gave our family confidence to book an appointment directly with the verified agent.',
  },
  {
    id: 3,
    name: 'Deepika S.',
    location: 'Rented 2BHK in Moghalrajpuram',
    quote:
      'Filtering by monthly rent, locality, and semi-furnished apartments was fast and accurate—no misleading duplicate listings.',
  },
];
