import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AuthProvider } from '../../context/AuthContext';
import { ToastProvider } from '../../context/ToastContext';
import LoginPage from './LoginPage';
import RegisterPage from './RegisterPage';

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
