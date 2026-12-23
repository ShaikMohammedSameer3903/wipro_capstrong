import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../../context/AuthContext';
import { ToastProvider } from '../../context/ToastContext';
import * as propertyService from '../../services/propertyService';
import HomeFit360Page from './HomeFit360Page';

vi.mock('../../services/propertyService', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    analyzeHomeFitPortfolio: vi.fn(),
  };
});

describe('HomeFit360Page decision intelligence', () => {
  it('renders weighted suitability score, recommendation reasons, and verification alerts', async () => {
    vi.mocked(propertyService.analyzeHomeFitPortfolio).mockResolvedValue({
      totalEvaluated: 1,
      algorithmWeights: {
        financial: 30,
        spaceAndFamily: 25,
        locationAndLifestyle: 25,
        verificationAndTrust: 20,
      },
      recommendations: [
        {
          property: {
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
            city: 'Vijayawada',
            locality: 'Benz Circle',
            images: [],
            amenities: [],
            documents: [],
          },
          suitabilityScore: 91,
          fitTier: 'Strong Match',
          breakdown: {
            financialScore: 28,
            spaceAndFamilyScore: 25,
            locationAndLifestyleScore: 21,
            verificationAndTrustScore: 17,
          },
          whyRecommended: [
            'Within your ₹60.00 L budget (₹11.50 L remaining).',
            'Located directly in your preferred Benz Circle neighbourhood.',
          ],
          verificationHighlights: [
            '1 of 4 legal document(s) still require review or upload.',
          ],
          pricePerSqft: 4110.17,
          localityAvgPricePerSqft: 4110.17,
          estimatedMonthlyOutflow: 33672,
          disclaimer:
            'HomeFit 360 scores reflect listing facts declared on EstateHub — perform independent legal due diligence.',
        },
      ],
    });

    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <ToastProvider>
            <MemoryRouter>
              <HomeFit360Page />
            </MemoryRouter>
          </ToastProvider>
        </AuthProvider>
      </QueryClientProvider>
    );

    expect(
      await screen.findByText('Skyline Residency 2BHK Apartment in Benz Circle')
    ).toBeInTheDocument();
    expect(screen.getByText('Strong Match')).toBeInTheDocument();
    expect(screen.getByText('91')).toBeInTheDocument();
    expect(
      screen.getByText(/Within your ₹60\.00 L budget/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/1 of 4 legal document\(s\) still require review/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Run HomeFit 360 Analysis/i }));
    expect(propertyService.analyzeHomeFitPortfolio).toHaveBeenCalled();
  });
});
