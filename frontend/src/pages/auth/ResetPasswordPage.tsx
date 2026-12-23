import { useState, type FormEvent } from 'react';
import { KeyRound } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { useToast } from '../../hooks/useToast';
import { evaluateStrongPassword } from '../../validations/authSchemas';

const AUTH_API_BASE =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:9001/api/auth';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const tokenFromUrl = searchParams.get('token') || '';
  const initialEmail = searchParams.get('email') || '';

  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const { showToast } = useToast();
  const navigate = useNavigate();

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setServerError(null);

    if (!tokenFromUrl) {
      if (!email.trim()) {
        setServerError('Email address is required.');
        return;
      }
      if (!/^\d{6}$/.test(otp.trim())) {
        setServerError('Enter the 6-digit OTP sent to your email.');
        return;
      }
    }

    if (!evaluateStrongPassword(newPassword).allMet) {
      setServerError(
        'Password must be at least 8 characters with uppercase, lowercase, number, and special character.'
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setServerError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = tokenFromUrl
        ? { token: tokenFromUrl, newPassword }
        : { email: email.trim(), otp: otp.trim(), newPassword };

      const response = await fetch(`${AUTH_API_BASE}/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await response.json().catch(() => ({}))) as { message?: string };
      if (!response.ok) {
        setServerError(data.message || 'Unable to reset password. Please check your details.');
        return;
      }

      showToast('Password updated successfully! Please sign in.', 'success');
      navigate('/login');
    } catch {
      setServerError('Unable to reach the authentication server.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-md items-center justify-center px-4 py-16">
      <div className="w-full rounded-2xl border border-[#e3e8f0] bg-white p-8 shadow-sm">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-[#0f8b6d]">
          <KeyRound className="h-5 w-5" />
        </div>
        <h1 className="mt-4 font-[Plus_Jakarta_Sans] text-2xl font-bold text-[#0e1a2b]">
          Reset Password
        </h1>
        <p className="mt-1.5 text-sm text-[#64748b]">
          {tokenFromUrl
            ? 'Create a strong new password for your EstateHub account.'
            : 'Enter your 6-digit OTP and create a strong new password.'}
        </p>

        {serverError && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700"
          >
            {serverError}
          </div>
        )}

        <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
          {!tokenFromUrl && (
            <>
              <Input
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
              />
              <Input
                label="6-Digit OTP"
                type="text"
                inputMode="numeric"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="123456"
              />
            </>
          )}
          <Input
            label="New Password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Minimum 8 chars with A-Z, a-z, 0-9, symbol"
          />
          <Input
            label="Confirm New Password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter new password"
          />

          <Button type="submit" variant="accent" size="lg" loading={submitting} className="w-full">
            Update Password
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-[#64748b]">
          <Link to="/login" className="font-semibold text-[#0e1a2b]">
            Return to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
