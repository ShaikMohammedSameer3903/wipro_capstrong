import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthContext } from '../../context/authContextObject';
import { AuthProvider } from '../../context/AuthContext';
import { ToastProvider } from '../../context/ToastContext';
import * as propertyService from '../../services/propertyService';
import * as searchService from '../../services/searchService';
import PropertyDetailsPage from './PropertyDetailsPage';
import PropertySearchPage from './PropertySearchPage';

vi.mock('../../components/property/PropertyMap', () => ({
    PropertyMap: ({ locality, city }) => (<div data-testid="property-map">
      Map: {locality}, {city}
    </div>),
}));

vi.mock('../../services/propertyService', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...actual,
        getPropertyById: vi.fn(),
    };
});

vi.mock('../../services/searchService', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...actual,
        searchProperties: vi.fn(),
    };
});

describe('PropertySearchPage & PropertyDetailsPage', () => {
    it('filters properties via search API and renders results', async () => {
        vi.mocked(searchService.searchProperties).mockResolvedValue({
            content: [
                {
                    id: 1001,
                    propertyCode: 'EH-1001',
                    agentId: 1,
                    agentName: 'Ramesh Babu Koneru',
                    agentEmail: 'ramesh@example.com',
                    agentVerified: true,
                    title: 'Skyline Residency 2BHK Apartment in Benz Circle',
                    description: '2BHK apartment',
                    category: 'APARTMENT',
                    transactionType: 'BUY',
                    status: 'ACTIVE',
                    verificationStatus: 'VERIFIED',
                    price: 4850000,
                    negotiable: true,
                    stateName: 'Andhra Pradesh',
                    district: 'NTR',
                    city: 'Vijayawada',
                    locality: 'Benz Circle',
                    fullAddress: 'MG Road',
                    pinCode: '520010',
                    bedrooms: 2,
                    bathrooms: 2,
                    liftAvailable: true,
                    securityAvailable: true,
                    featured: true,
                    version: 0,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                    images: [],
                    amenities: [],
                    documents: [],
                    measurement: { displayUnit: 'SQ_FT', superBuiltUpArea: 1180 },
                },
            ],
            totalElements: 1,
            totalPages: 1,
            number: 0,
            size: 9,
        });

        const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
        render(<QueryClientProvider client={queryClient}>
        <AuthProvider>
          <ToastProvider>
            <MemoryRouter initialEntries={['/search?city=Vijayawada&bedrooms=2']}>
              <PropertySearchPage />
            </MemoryRouter>
          </ToastProvider>
        </AuthProvider>
      </QueryClientProvider>);

        expect(await screen.findByText('Skyline Residency 2BHK Apartment in Benz Circle')).toBeInTheDocument();
    });

    const baseProperty = {
        id: 1001,
        propertyCode: 'EH-1001',
        agentId: 1,
        agentName: 'Ramesh Babu Koneru',
        agentEmail: 'ramesh@example.com',
        agentVerified: true,
        title: 'Skyline Residency 2BHK Apartment in Benz Circle',
        description: 'Well-ventilated 2BHK near MG Road.',
        category: 'APARTMENT',
        transactionType: 'BUY',
        status: 'ACTIVE',
        verificationStatus: 'VERIFIED',
        price: 4850000,
        negotiable: true,
        stateName: 'Andhra Pradesh',
        district: 'NTR',
        city: 'Vijayawada',
        locality: 'Benz Circle',
        fullAddress: 'MG Road',
        pinCode: '520010',
        bedrooms: 2,
        bathrooms: 2,
        liftAvailable: true,
        securityAvailable: true,
        featured: true,
        version: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        images: [],
        amenities: ['Covered Parking', 'Lift'],
        measurement: {
            displayUnit: 'SQ_FT',
            carpetArea: 960,
            builtUpArea: 1090,
            superBuiltUpArea: 1180,
        },
        documents: [
            {
                id: 1,
                documentType: 'SALE_DEED',
                documentName: 'Registered Sale Deed',
                uploaded: true,
                verificationStatus: 'VERIFIED',
            },
        ],
        ownershipRecord: {
            ownershipHistoryAvailable: false,
            newlyDeveloped: false,
        },
    };

    it('gates full address, measurements, ownership, documents, and map when visitor is not logged in', async () => {
        vi.mocked(propertyService.getPropertyById).mockResolvedValue(baseProperty);

        const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
        render(<QueryClientProvider client={queryClient}>
        <AuthProvider>
          <ToastProvider>
            <MemoryRouter initialEntries={['/properties/1001']}>
              <Routes>
                <Route path="/properties/:id" element={<PropertyDetailsPage />}/>
              </Routes>
            </MemoryRouter>
          </ToastProvider>
        </AuthProvider>
      </QueryClientProvider>);

        expect(await screen.findByText('Skyline Residency 2BHK Apartment in Benz Circle')).toBeInTheDocument();
        expect(screen.getByText(/Sign in to view full street address & PIN code/i)).toBeInTheDocument();
        expect(screen.getByText(/Sign in to view detailed area & plot measurements/i)).toBeInTheDocument();
        expect(screen.getByText(/Login required to view ownership history/i)).toBeInTheDocument();
        expect(screen.getByText(/Sign in to inspect legal & land document verification/i)).toBeInTheDocument();
        expect(screen.queryByTestId('property-map')).not.toBeInTheDocument();
    });

    it('renders full 8-section PropertyDetailsPage with address, measurements, documents disclaimer, and map for logged-in user', async () => {
        vi.mocked(propertyService.getPropertyById).mockResolvedValue(baseProperty);

        const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
        render(<QueryClientProvider client={queryClient}>
        <AuthContext.Provider value={{
                user: { username: 'Ananya', email: 'customer@estatehub.example.com', role: 'CUSTOMER', accessToken: 'valid-token' },
                setSessionUser: vi.fn(),
                clearSession: vi.fn(),
            }}>
          <ToastProvider>
            <MemoryRouter initialEntries={['/properties/1001']}>
              <Routes>
                <Route path="/properties/:id" element={<PropertyDetailsPage />}/>
              </Routes>
            </MemoryRouter>
          </ToastProvider>
        </AuthContext.Provider>
      </QueryClientProvider>);

        expect(await screen.findByText('Skyline Residency 2BHK Apartment in Benz Circle')).toBeInTheDocument();
        expect(screen.getByText(/960 sq.ft./i)).toBeInTheDocument();
        expect(screen.getByText('Ownership history has not been provided or verified.')).toBeInTheDocument();
        expect(screen.getByText('Registered Sale Deed')).toBeInTheDocument();
        expect(screen.getByText(/not a substitute for independent legal due diligence/i)).toBeInTheDocument();
        expect(screen.getByTestId('property-map')).toHaveTextContent('Map: Benz Circle, Vijayawada');
    });
});
