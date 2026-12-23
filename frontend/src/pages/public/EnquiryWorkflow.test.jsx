import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthContext } from '../../context/authContextObject';
import { ToastProvider } from '../../context/ToastContext';
import * as enquiryService from '../../services/enquiryService';
import * as propertyService from '../../services/propertyService';
import PropertyDetailsPage from './PropertyDetailsPage';

vi.mock('../../components/property/PropertyMap', () => ({
    PropertyMap: () => <div data-testid="property-map"/>,
}));

vi.mock('../../services/propertyService', async (importOriginal) => {
    const actual = await importOriginal();
    return { ...actual, getPropertyById: vi.fn() };
});

vi.mock('../../services/enquiryService', async (importOriginal) => {
    const actual = await importOriginal();
    return { ...actual, submitEnquiry: vi.fn() };
});

describe('Property enquiry submission workflow', () => {
    it('opens enquiry modal for authenticated customer and submits enquiry', async () => {
        const user = userEvent.setup();
        vi.mocked(propertyService.getPropertyById).mockResolvedValue({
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
        });

        vi.mocked(enquiryService.submitEnquiry).mockResolvedValue({
            id: 55,
            propertyId: 1001,
            propertyCode: 'EH-1001',
            propertyTitle: 'Skyline Residency 2BHK Apartment in Benz Circle',
            customerId: 10,
            customerName: 'Karthik V',
            customerEmail: 'karthik@example.com',
            customerPhone: '+919876543210',
            agentId: 1,
            agentName: 'Ramesh Babu Koneru',
            message: 'Please share floor plan and visit availability.',
            status: 'NEW',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            responses: [],
        });

        const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
        render(<QueryClientProvider client={queryClient}>
        <AuthContext.Provider value={{
                user: {
                    username: 'Karthik V',
                    email: 'karthik@example.com',
                    role: 'CUSTOMER',
                },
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

        const sendButtons = await screen.findAllByRole('button', { name: /Send Enquiry/i });
        await user.click(sendButtons[0]);

        await user.type(screen.getByLabelText(/Phone Number/i), '+919876543210');
        await user.type(screen.getByLabelText(/^Message$/i), 'Please share floor plan and visit availability.');
        await user.click(screen.getByRole('button', { name: /Submit Enquiry/i }));

        expect(vi.mocked(enquiryService.submitEnquiry)).toHaveBeenCalledTimes(1);
        expect(await screen.findByText(/Enquiry submitted! The assigned agent has been notified/i)).toBeInTheDocument();
    });
});
