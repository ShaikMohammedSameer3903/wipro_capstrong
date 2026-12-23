import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { MailCheck } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { useToast } from '../../hooks/useToast';
import { getVisitorId } from '../../utils/fingerprintService';
import { forgotPasswordEmailSchema } from '../../validations/authSchemas';

const AUTH_API_BASE =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:9001/api/auth';

export default function ForgotPasswordPage() {
  const [serverError, setServerError] = useState<string | null>(null);
  const { showToast } = useToast();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<{ email: string }>({
    resolver: zodResolver(forgotPasswordEmailSchema),
  });

  async function onSubmit(values: { email: string }) {
    setServerError(null);
    try {
      const visitorId = await getVisitorId();
      const response = await fetch(`${AUTH_API_BASE}/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: values.email.trim(), visitorId }),
      });

      const data = (await response.json().catch(() => ({}))) as { message?: string };
      if (!response.ok) {
        setServerError(data.message || 'Unable to process password reset request.');
        return;
      }

      showToast(data.message || 'If the account exists, an OTP has been sent.', 'success');
      navigate(`/reset-password?email=${encodeURIComponent(values.email.trim())}`);
    } catch {
      setServerError('Unable to reach the authentication server.');
    }
  }

  return (
    <div className="mx-auto flex max-w-md items-center justify-center px-4 py-16">
      <div className="w-full rounded-2xl border border-[#e3e8f0] bg-white p-8 shadow-sm">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-[#0f8b6d]">
          <MailCheck className="h-5 w-5" />
        </div>
        <h1 className="mt-4 font-[Plus_Jakarta_Sans] text-2xl font-bold text-[#0e1a2b]">
          Forgot Password
        </h1>
        <p className="mt-1.5 text-sm text-[#64748b]">
          Enter your registered email address to receive a time-limited verification OTP.
        </p>

        {serverError && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700"
          >
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
          <Input
            label="Email Address"
            type="email"
            placeholder="name@example.com"
            error={errors.email?.message}
            {...register('email')}
          />

          <Button type="submit" variant="primary" size="lg" loading={isSubmitting} className="w-full">
            Send Reset OTP
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-[#64748b]">
          Remembered your password?{' '}
          <Link to="/login" className="font-semibold text-[#0f8b6d]">
            Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
