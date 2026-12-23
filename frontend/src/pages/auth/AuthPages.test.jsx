import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../../context/AuthContext';
import { ToastProvider } from '../../context/ToastContext';
import { useAuth } from '../../hooks/useAuth';
import { SESSION_MAX_AGE_MS } from '../../services/apiClient';
import LoginPage from './LoginPage';
import RegisterPage from './RegisterPage';
import VerifyEmailPage from './VerifyEmailPage';

function renderWithProviders(ui) {
    return render(<AuthProvider>
      <ToastProvider>
        <MemoryRouter>{ui}</MemoryRouter>
      </ToastProvider>
    </AuthProvider>);
}

describe('LoginPage validation', () => {
    it('shows validation errors when submitting empty login form', async () => {
        const user = userEvent.setup();
        renderWithProviders(<LoginPage />);

        await user.click(screen.getByRole('button', { name: /^Sign In$/i }));

        expect(await screen.findByText('Email address is required.')).toBeInTheDocument();
        expect(screen.getByText('Password is required.')).toBeInTheDocument();
    });

    it('toggles password visibility', async () => {
        const user = userEvent.setup();
        renderWithProviders(<LoginPage />);

        const passwordInput = screen.getByLabelText(/^Password$/i);
        expect(passwordInput).toHaveAttribute('type', 'password');

        await user.click(screen.getByRole('button', { name: /Show password/i }));
        expect(passwordInput).toHaveAttribute('type', 'text');
    });
});

describe('RegisterPage validation', () => {
    it('validates strong password rules while typing and checks terms acceptance', async () => {
        const user = userEvent.setup();
        renderWithProviders(<RegisterPage />);

        const passwordInput = screen.getByLabelText(/^Password$/i);
        await user.type(passwordInput, 'Abcdef1@');

        expect(screen.getByText('At least 8 characters').closest('li')).toHaveClass('text-[#16a34a]');
        await user.click(screen.getByRole('button', { name: /Create Account/i }));

        expect(await screen.findByText('You must accept the Terms and Conditions to register.')).toBeInTheDocument();
    });
});

function SessionProbe() {
    const { user } = useAuth();
    return <div data-testid="session-email">{user?.email || 'SIGNED_OUT'}</div>;
}

describe('3-hour login session timeout & Email verification', () => {
    afterEach(() => {
        sessionStorage.clear();
        localStorage.clear();
        vi.restoreAllMocks();
        vi.useRealTimers();
    });

    it('auto-logs out when 3 hours have elapsed since loginAt', async () => {
        vi.useFakeTimers();
        const now = Date.now();
        sessionStorage.setItem('authUser', JSON.stringify({
            username: 'Timer User',
            email: 'timer@example.com',
            role: 'CUSTOMER',
            accessToken: 'dummy-token',
            loginAt: now - (SESSION_MAX_AGE_MS - 1000),
        }));
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) }));

        renderWithProviders(<SessionProbe />);
        expect(screen.getByTestId('session-email')).toHaveTextContent('timer@example.com');

        await act(async () => {
            await vi.advanceTimersByTimeAsync(1200);
        });
        expect(screen.getByTestId('session-email')).toHaveTextContent('SIGNED_OUT');
    });

    it('verifies email token on VerifyEmailPage', async () => {
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
            ok: true,
            json: async () => ({ message: 'Email address verified successfully.' }),
        }));

        render(<AuthProvider>
        <ToastProvider>
          <MemoryRouter initialEntries={['/verify-email?token=test-token-123']}>
            <VerifyEmailPage />
          </MemoryRouter>
        </ToastProvider>
      </AuthProvider>);

        expect(await screen.findByText('Email address verified successfully.')).toBeInTheDocument();
    });
});
