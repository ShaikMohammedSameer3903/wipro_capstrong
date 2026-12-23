import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '../../context/ToastContext';
import { AuthContext } from '../../context/authContextObject';
import PropertyDetailsPage from './PropertyDetailsPage';

vi.mock('../../services/propertyService', async () => {
    const actual = await vi.importActual('../../services/propertyService');
    return {
        ...actual,
        getPropertyById: vi.fn().mockResolvedValue({
            id: 1001,
            propertyCode: 'EH-1001',
            agentId: 1,
            agentName: 'Ramesh Babu Koneru',
            agentEmail: 'ramesh.agent@estatehub.example.com',
            agentVerified: true,
            title: 'Skyline Residency 2BHK Apartment in Benz Circle',
            description: '2BHK apartment near MG Road.',
            category: 'APARTMENT',
            transactionType: 'BUY',
            status: 'ACTIVE',
            verificationStatus: 'VERIFIED',
            price: 4850000,
            negotiable: true,
            propertyCondition: 'Ready to Move',
            furnishingStatus: 'Semi-Furnished',
            stateName: 'Andhra Pradesh',
            district: 'NTR',
            city: 'Vijayawada',
            locality: 'Benz Circle',
            fullAddress: 'MG Road, Vijayawada',
            pinCode: '520010',
            latitude: 16.5015,
            longitude: 80.6545,
            bedrooms: 2,
            bathrooms: 2,
            balconies: 2,
            floorNumber: 3,
            totalFloors: 5,
            parking: '1 Covered Car Parking',
            facingDirection: 'East',
            propertyAge: '3 Years',
            societyName: 'Skyline Residency',
            maintenanceCharges: 2200,
            monthlyRent: null,
            securityDeposit: null,
            leaseDurationMonths: null,
            availableFromDate: null,
            liftAvailable: true,
            waterSupply: 'Municipal & Borewell',
            securityAvailable: true,
            surveyNumber: null,
            landClassification: null,
            roadAccess: null,
            roadWidthFt: null,
            landUse: null,
            boundaryDetails: null,
            nearbyInfrastructure: null,
            nearbySchools: null,
            nearbyHospitals: null,
            nearbyTransport: null,
            nearbyShopping: null,
            featured: true,
            archived: false,
            createdAt: '2026-01-01T00:00:00Z',
            updatedAt: '2026-01-01T00:00:00Z',
            images: [],
            amenities: [],
            measurement: null,
            documents: [],
            ownershipRecord: null,
        }),
    };
});

const scheduleVisitMock = vi.fn().mockResolvedValue({
    id: 88,
    status: 'REQUESTED',
});

vi.mock('../../services/visitService', () => ({
    getAvailableSlots: vi.fn().mockResolvedValue([
        { startTime: '09:00:00', endTime: '10:00:00', available: false, reason: 'Agent booked' },
        { startTime: '10:00:00', endTime: '11:00:00', available: true, reason: null },
    ]),
    scheduleVisit: (...args) => scheduleVisitMock(...args),
}));

describe('Site visit scheduling workflow', () => {
    it('opens site visit modal, loads available slots, and submits booking', async () => {
        const queryClient = new QueryClient({
            defaultOptions: { queries: { retry: false } },
        });

        render(<QueryClientProvider client={queryClient}>
        <AuthContext.Provider value={{
                user: {
                    username: 'Ananya',
                    email: 'ananya@estatehub.local',
                    role: 'CUSTOMER',
                    accessToken: 'mock-jwt',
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

        const scheduleBtn = await screen.findByRole('button', {
            name: /schedule site visit/i,
        });
        fireEvent.click(scheduleBtn);

        expect(await screen.findByRole('heading', { name: /schedule site visit/i })).toBeInTheDocument();

        const availableSlot = await screen.findByRole('button', { name: '10:00' });
        const bookedSlot = screen.getByRole('button', { name: '09:00' });
        expect(bookedSlot).toBeDisabled();

        fireEvent.click(availableSlot);
        fireEvent.click(screen.getByRole('button', { name: /confirm site visit/i }));

        await waitFor(() => {
            expect(scheduleVisitMock).toHaveBeenCalledWith(expect.objectContaining({
                propertyId: 1001,
                propertyCode: 'EH-1001',
                agentId: 1,
                slotStart: '10:00:00',
            }));
        });
    });
});
