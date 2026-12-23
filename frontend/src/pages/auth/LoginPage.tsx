import { useRef, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, KeyRound, ShieldCheck } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { useAuth } from '../../hooks/useAuth';
import { usePageEntrance } from '../../hooks/usePageEntrance';
import { useToast } from '../../hooks/useToast';
import { getVisitorId } from '../../utils/fingerprintService';
import { fetchGoogleOAuthStatus, getGoogleAuthorizationUrl } from '../../services/authService';
import type { UserRole } from '../../types/api';
import { loginSchema, type LoginFormValues } from '../../validations/authSchemas';

const AUTH_API_BASE =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:9001/api/auth';

export default function LoginPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  usePageEntrance(containerRef, '.eh-reveal');
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const { setSessionUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', rememberMe: false },
  });

  async function onSubmit(values: LoginFormValues) {
    setServerError(null);
    try {
      const visitorId = await getVisitorId();
      const response = await fetch(`${AUTH_API_BASE}/login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: values.email.trim(),
          password: values.password,
          visitorId,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        message?: string;
        username?: string;
        email?: string;
        role?: UserRole;
        accessToken?: string;
        biometricEnrolled?: boolean;
      };

      if (!response.ok) {
        setServerError(data.message || 'Invalid email or password.');
        return;
      }

      setSessionUser(
        {
          username: data.username || values.email.trim(),
          email: data.email || values.email.trim(),
          role: data.role || 'CUSTOMER',
          accessToken: data.accessToken,
          biometricEnrolled: data.biometricEnrolled,
        },
        Boolean(values.rememberMe)
      );
      showToast('Welcome back to EstateHub!', 'success');
      if (data.role === 'ADMIN') {
        navigate('/admin/dashboard');
      } else if (data.role === 'AGENT') {
        navigate('/agent/dashboard');
      } else {
        navigate('/');
      }
    } catch {
      setServerError('Unable to reach the authentication server. Please verify it is running.');
    }
  }

  async function handleGoogleAuth() {
    const status = await fetchGoogleOAuthStatus();
    if (!status.reachable) {
      showToast(
        'Authentication service is currently offline. Start backend services (ports 9000-9007) and try again.',
        'error'
      );
      return;
    }
    if (!status.googleConfigured) {
      showToast(
        'Configure GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in backend/.env to enable live Google sign-in.',
        'info'
      );
      return;
    }
    window.location.href = getGoogleAuthorizationUrl(status.authorizationPath);
  }

  return (
    <div ref={containerRef} className="mx-auto flex max-w-5xl items-center justify-center px-4 py-12 sm:px-6">
      <div className="eh-reveal grid w-full overflow-hidden rounded-2xl border border-[#e3e8f0] bg-white shadow-sm md:grid-cols-5">
        <div className="hidden flex-col justify-between bg-[#0e1a2b] p-8 text-white md:col-span-2 md:flex">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#2b7fd9]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Secure Account Access
            </span>
            <h1 className="mt-4 font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-white">
              Welcome back to EstateHub
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Access your saved Vijayawada properties, compare listings side-by-side,
              track enquiries, and manage scheduled site visits.
            </p>
          </div>
          <p className="text-xs text-slate-400">
            Protected with BCrypt password hashing, device security checks, and optional
            WebAuthn passkeys.
          </p>
        </div>

        <div className="p-6 sm:p-10 md:col-span-3">
          <h2 className="font-[Plus_Jakarta_Sans] text-2xl font-bold text-[#0e1a2b]">
            Sign in to your account
          </h2>
          <p className="mt-1 text-sm text-[#64748b]">
            Enter your registered email and password below.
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
              autoComplete="email"
              placeholder="name@example.com"
              error={errors.email?.message}
              {...register('email')}
            />

            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
              error={errors.password?.message}
              rightAdornment={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-[#0e1a2b] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
              {...register('password')}
            />

            <div className="flex items-center justify-between text-sm">
              <label className="inline-flex items-center gap-2 text-[#475569] cursor-pointer">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-slate-300 text-[#0f8b6d] focus:ring-[#0f8b6d]"
                  {...register('rememberMe')}
                />
                Remember me
              </label>

              <Link
                to="/forgot-password"
                className="font-semibold text-[#0f8b6d] hover:text-[#0b6e56]"
              >
                Forgot password?
              </Link>
            </div>

            <Button type="submit" variant="primary" size="lg" loading={isSubmitting} className="w-full">
              Sign In
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#e3e8f0]" />
            <span className="text-xs font-medium uppercase text-[#64748b]">or</span>
            <div className="h-px flex-1 bg-[#e3e8f0]" />
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            <Button type="button" variant="outline" onClick={handleGoogleAuth}>
              <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              Continue with Google
            </Button>

            <Link
              to="/auth"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#e3e8f0] bg-white px-4 text-sm font-semibold text-[#0e1a2b] transition hover:bg-slate-50"
            >
              <KeyRound className="h-4 w-4 text-[#0f8b6d]" />
              Passkey Portal
            </Link>
          </div>

          <p className="mt-6 text-center text-sm text-[#64748b]">
            New to EstateHub?{' '}
            <Link to="/register" className="font-semibold text-[#0f8b6d] hover:text-[#0b6e56]">
              Register a new account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
