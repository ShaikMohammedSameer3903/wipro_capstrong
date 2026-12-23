import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../../context/AuthContext';
import { ToastProvider } from '../../context/ToastContext';
import * as propertyService from '../../services/propertyService';
import HomePage from './HomePage';

vi.mock('../../services/propertyService', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...actual,
        listPublicProperties: vi.fn(),
    };
});

describe('HomePage', () => {
    it('renders EstateHub hero search, live properties, and Vijayawada locations', async () => {
        vi.mocked(propertyService.listPublicProperties).mockResolvedValue({
            content: [
                {
                    id: 1001,
                    propertyCode: 'EH-1001',
                    agentId: 1,
                    agentName: 'Ramesh Babu Koneru',
                    agentEmail: 'ramesh@example.com',
                    agentVerified: true,
                    title: 'Skyline Residency 2BHK Apartment in Benz Circle',
                    description: '2BHK flat near MG Road',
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
            size: 12,
        });

        const queryClient = new QueryClient({
            defaultOptions: { queries: { retry: false } },
        });

        render(<QueryClientProvider client={queryClient}>
        <AuthProvider>
          <ToastProvider>
            <MemoryRouter>
              <HomePage />
            </MemoryRouter>
          </ToastProvider>
        </AuthProvider>
      </QueryClientProvider>);

        expect(screen.getByRole('heading', {
            name: /Find Verified Homes & Land Across Vijayawada/i,
        })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Search Properties/i })).toBeInTheDocument();
        expect(await screen.findAllByText('Skyline Residency 2BHK Apartment in Benz Circle')).not.toHaveLength(0);
        expect(screen.getByText('Benz Circle')).toBeInTheDocument();
    });
});
