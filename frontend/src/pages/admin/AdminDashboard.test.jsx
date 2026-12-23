import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '../../context/ToastContext';
import { AuthContext } from '../../context/authContextObject';
import { AdminOverviewPage } from './AdminOverviewAndUsersPages';
import { AdminCategoriesPage } from './AdminPropertiesAndCategoriesPages';

const createCategoryMock = vi.fn().mockResolvedValue({
    id: 7,
    code: 'PENTHOUSE',
    name: 'Penthouse',
    description: 'Top-floor suite',
    displayOrder: 7,
    active: true,
});

vi.mock('../../services/adminService', () => ({
    getAdminPropertyAnalytics: vi.fn().mockResolvedValue({
        totalProperties: 8,
        activeCount: 7,
        pendingApprovalCount: 1,
        rejectedCount: 0,
        soldOrRentedCount: 0,
        byStatus: { ACTIVE: 7, PENDING_APPROVAL: 1 },
        byCategory: { APARTMENT: 4, VILLA: 1 },
        byTransaction: { BUY: 6, RENT: 2 },
        byLocality: { 'Benz Circle': 2, Patamata: 2 },
    }),
    listAdminUsers: vi.fn().mockResolvedValue([
        {
            id: 1,
            username: 'EstateHub Admin',
            email: 'admin@estatehub.example.com',
            phone: null,
            roles: ['ADMIN'],
            accountStatus: 'ACTIVE',
            emailVerified: true,
            oauthProvider: 'LOCAL',
            createdAt: '2026-01-01T00:00:00Z',
        },
    ]),
    listAdminAgents: vi.fn().mockResolvedValue([
        {
            id: 1,
            userId: 1,
            fullName: 'Ramesh Babu Koneru',
            email: 'ramesh.agent@estatehub.example.com',
            phone: null,
            agencyName: 'Koneru Realty',
            reraRegistrationNumber: 'AP-RERA-1',
            experienceYears: 8,
            city: 'Vijayawada',
            primaryLocality: 'Benz Circle',
            bio: null,
            profileImageUrl: null,
            verificationStatus: 'VERIFIED',
            verificationDocumentUrl: null,
            accountStatus: 'ACTIVE',
        },
    ]),
    listAdminEnquiries: vi.fn().mockResolvedValue([]),
    listAdminVisits: vi.fn().mockResolvedValue([]),
    listPendingProperties: vi.fn().mockResolvedValue({
        content: [],
        totalElements: 0,
        totalPages: 0,
        number: 0,
        size: 5,
        first: true,
        last: true,
    }),
    listAdminCategories: vi.fn().mockResolvedValue([
        {
            id: 1,
            code: 'APARTMENT',
            name: 'Apartment',
            description: 'Flats and gated societies',
            displayOrder: 1,
            active: true,
        },
    ]),
    createAdminCategory: (...args) => createCategoryMock(...args),
    updateAdminCategory: vi.fn(),
    deleteAdminCategory: vi.fn(),
}));

describe('Admin Dashboard and Category Management', () => {
    it('renders platform analytics KPIs and creates a new category', async () => {
        const queryClient = new QueryClient({
            defaultOptions: { queries: { retry: false } },
        });

        const authValue = {
            user: {
                username: 'EstateHub Admin',
                email: 'admin@estatehub.example.com',
                role: 'ADMIN',
                accessToken: 'admin-jwt',
            },
            setSessionUser: vi.fn(),
            clearSession: vi.fn(),
        };

        const { rerender } = render(<QueryClientProvider client={queryClient}>
        <AuthContext.Provider value={authValue}>
          <ToastProvider>
            <MemoryRouter>
              <AdminOverviewPage />
            </MemoryRouter>
          </ToastProvider>
        </AuthContext.Provider>
      </QueryClientProvider>);

        expect(await screen.findByRole('heading', { name: /platform analytics & overview/i })).toBeInTheDocument();
        expect(await screen.findByText('8')).toBeInTheDocument();

        rerender(<QueryClientProvider client={queryClient}>
        <AuthContext.Provider value={authValue}>
          <ToastProvider>
            <MemoryRouter>
              <AdminCategoriesPage />
            </MemoryRouter>
          </ToastProvider>
        </AuthContext.Provider>
      </QueryClientProvider>);

        expect(await screen.findByText('Apartment')).toBeInTheDocument();

        fireEvent.change(screen.getByLabelText(/^code/i), {
            target: { value: 'PENTHOUSE' },
        });
        fireEvent.change(screen.getByLabelText(/display name/i), {
            target: { value: 'Penthouse' },
        });
        fireEvent.click(screen.getByRole('button', { name: /add category/i }));

        await waitFor(() => {
            expect(createCategoryMock).toHaveBeenCalledWith(expect.objectContaining({
                code: 'PENTHOUSE',
                name: 'Penthouse',
            }));
        });
    });
});
