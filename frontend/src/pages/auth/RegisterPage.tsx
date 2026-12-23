import { useRef, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Building2, Check, Circle, Eye, EyeOff, UserRound } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { usePageEntrance } from '../../hooks/usePageEntrance';
import { useToast } from '../../hooks/useToast';
import { getVisitorId } from '../../utils/fingerprintService';
import {
  evaluateStrongPassword,
  registerSchema,
  type RegisterFormValues,
} from '../../validations/authSchemas';

const AUTH_API_BASE =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:9001/api/auth';

export default function RegisterPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  usePageEntrance(containerRef, '.eh-reveal');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const { showToast } = useToast();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    mode: 'onChange',
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      accountType: 'CUSTOMER',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
    },
  });

  const watchedPassword = useWatch({ control, name: 'password' }) || '';
  const watchedAccountType = useWatch({ control, name: 'accountType' }) || 'CUSTOMER';
  const passwordEvaluation = evaluateStrongPassword(watchedPassword);

  async function onSubmit(values: RegisterFormValues) {
    setServerError(null);
    try {
      const visitorId = await getVisitorId();
      const response = await fetch(`${AUTH_API_BASE}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: values.fullName.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
          role: values.accountType,
          password: values.password,
          confirmPassword: values.confirmPassword,
          visitorId,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as { message?: string };

      if (!response.ok) {
        setServerError(data.message || 'Registration failed. Please check your details.');
        return;
      }

      showToast('Account created successfully! Please sign in to continue.', 'success');
      navigate('/login');
    } catch {
      setServerError('Unable to reach the authentication server. Please verify it is running.');
    }
  }

  return (
    <div ref={containerRef} className="mx-auto flex max-w-5xl items-center justify-center px-4 py-12 sm:px-6">
      <div className="eh-reveal grid w-full overflow-hidden rounded-2xl border border-[#e3e8f0] bg-white shadow-sm md:grid-cols-5">
        <div className="hidden flex-col justify-between bg-[#0e1a2b] p-8 text-white md:col-span-2 md:flex">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#2b7fd9]">
              Customer &amp; Agent Onboarding
            </span>
            <h1 className="mt-4 font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-white">
              Create your EstateHub account
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Register as a Customer to save properties and schedule site visits, or as
              an Agent to list verified properties in Vijayawada.
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-xs text-slate-200">
            <p className="font-semibold text-white">Strong Password Policy</p>
            <p className="mt-1 text-slate-300">
              Minimum 8 characters including uppercase, lowercase, number, and a special
              character.
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-10 md:col-span-3">
          <h2 className="font-[Plus_Jakarta_Sans] text-2xl font-bold text-[#0e1a2b]">
            Register a new account
          </h2>
          <p className="mt-1 text-sm text-[#64748b]">
            Choose your account type and complete your registration details.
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
            <div>
              <span className="mb-1.5 block text-sm font-medium text-[#1e293b]">
                Account Type
              </span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setValue('accountType', 'CUSTOMER', { shouldValidate: true })}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition cursor-pointer ${
                    watchedAccountType === 'CUSTOMER'
                      ? 'border-[#1667c8] bg-blue-50 text-[#0f52a6]'
                      : 'border-[#e3e8f0] bg-white text-[#3f4d63] hover:bg-slate-50'
                  }`}
                >
                  <UserRound className="h-4 w-4" />
                  Customer
                </button>
                <button
                  type="button"
                  onClick={() => setValue('accountType', 'AGENT', { shouldValidate: true })}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition cursor-pointer ${
                    watchedAccountType === 'AGENT'
                      ? 'border-[#1667c8] bg-blue-50 text-[#0f52a6]'
                      : 'border-[#e3e8f0] bg-white text-[#3f4d63] hover:bg-slate-50'
                  }`}
                >
                  <Building2 className="h-4 w-4" />
                  Property Agent
                </button>
              </div>
            </div>

            <Input
              label="Full Name"
              type="text"
              autoComplete="name"
              placeholder="Srinivas Rao K."
              error={errors.fullName?.message}
              {...register('fullName')}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Email Address"
                type="email"
                autoComplete="email"
                placeholder="name@example.com"
                error={errors.email?.message}
                {...register('email')}
              />

              <Input
                label="Phone Number"
                type="tel"
                autoComplete="tel"
                placeholder="+91 9876543210"
                error={errors.phone?.message}
                {...register('phone')}
              />
            </div>

            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Create a strong password"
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

            <ul
              aria-label="Password requirements"
              className="grid gap-1.5 rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-3 text-xs sm:grid-cols-2"
            >
              {passwordEvaluation.checks.map((rule) => (
                <li
                  key={rule.id}
                  className={`flex items-center gap-1.5 ${
                    rule.met ? 'font-medium text-[#16a34a]' : 'text-[#64748b]'
                  }`}
                >
                  {rule.met ? (
                    <Check className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <Circle className="h-3 w-3 shrink-0" />
                  )}
                  <span>{rule.label}</span>
                </li>
              ))}
            </ul>

            <Input
              label="Confirm Password"
              type={showConfirmPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Re-enter your password"
              error={errors.confirmPassword?.message}
              rightAdornment={
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-[#0e1a2b] cursor-pointer"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              }
              {...register('confirmPassword')}
            />

            <div>
              <label className="flex items-start gap-2.5 text-xs text-[#475569] cursor-pointer">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0f8b6d] focus:ring-[#0f8b6d]"
                  {...register('acceptTerms')}
                />
                <span>
                  I agree to the{' '}
                  <Link to="/terms" className="font-semibold text-[#0f8b6d] underline">
                    Terms &amp; Conditions
                  </Link>{' '}
                  and{' '}
                  <Link to="/privacy" className="font-semibold text-[#0f8b6d] underline">
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>
              {errors.acceptTerms?.message && (
                <p role="alert" className="mt-1 text-xs font-medium text-[#dc2626]">
                  {errors.acceptTerms.message}
                </p>
              )}
            </div>

            <Button type="submit" variant="accent" size="lg" loading={isSubmitting} className="w-full">
              Create Account
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-[#64748b]">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[#0e1a2b] hover:text-[#0f8b6d]">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
