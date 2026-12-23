import { useEffect, useState } from 'react';
import { Building2, Link2, ShieldAlert, UserRound } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { completeOAuthRoleSelection, fetchCurrentUser, linkGoogleAccount, } from '../../services/authService';
import { refreshAccessToken } from '../../services/apiClient';

export default function OAuthCallbackPage() {
    const [searchParams] = useSearchParams();
    const status = searchParams.get('status') || 'success';
    const email = searchParams.get('email') || '';
    const linkToken = searchParams.get('linkToken') || '';
    const errorParam = searchParams.get('message') || '';

    const [selectedRole, setSelectedRole] = useState('CUSTOMER');
    const [password, setPassword] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(errorParam || null);

    const { setSessionUser } = useAuth();
    const { showToast } = useToast();
    const navigate = useNavigate();

    useEffect(() => {
        if (status !== 'success')
            return;
        let active = true;

        fetchCurrentUser()
            .then(async (profile) => {
            if (!active)
                return;
            const accessToken = await refreshAccessToken();
            if (!active)
                return;
            setSessionUser({
                username: profile.username,
                email: profile.email,
                role: profile.primaryRole || 'CUSTOMER',
                accessToken: accessToken || undefined,
                biometricEnrolled: profile.biometricEnrolled,
                emailVerified: profile.emailVerified ?? true,
                loginAt: Date.now(),
            });
            showToast('Signed in with Google successfully!', 'success');
            navigate('/', { replace: true });
        })
            .catch((err) => {
            if (!active)
                return;
            setError(err instanceof Error ? err.message : 'Unable to complete Google sign-in.');
        });

        return () => {
            active = false;
        };
    }, [status, navigate, setSessionUser, showToast]);

    async function handleRoleSubmit(e) {
        e.preventDefault();
        setSubmitting(true);
        setError(null);
        try {
            const result = await completeOAuthRoleSelection(selectedRole);
            setSessionUser({
                username: result.user.username,
                email: result.user.email,
                role: result.user.primaryRole,
                accessToken: result.accessToken,
                biometricEnrolled: result.user.biometricEnrolled,
                emailVerified: result.user.emailVerified ?? true,
                loginAt: result.loginAt || Date.now(),
            });
            showToast('Google account ready! Welcome to EstateHub.', 'success');
            navigate('/', { replace: true });
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to save account role.');
        }
        finally {
            setSubmitting(false);
        }
    }

    async function handleLinkSubmit(e) {
        e.preventDefault();
        if (!password) {
            setError('Enter your existing EstateHub password to link Google safely.');
            return;
        }
        setSubmitting(true);
        setError(null);
        try {
            const result = await linkGoogleAccount(linkToken, password);
            setSessionUser({
                username: result.user.username,
                email: result.user.email,
                role: result.user.primaryRole,
                accessToken: result.accessToken,
                biometricEnrolled: result.user.biometricEnrolled,
                emailVerified: result.user.emailVerified ?? true,
                loginAt: result.loginAt || Date.now(),
            });
            showToast('Google account linked and signed in!', 'success');
            navigate('/', { replace: true });
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Unable to link Google account.');
        }
        finally {
            setSubmitting(false);
        }
    }

    if (status === 'role_required') {
        return (<div className="mx-auto flex max-w-md items-center justify-center px-4 py-16">
        <form onSubmit={handleRoleSubmit} className="w-full space-y-5 rounded-2xl border border-[#e3e8f0] bg-white p-8 shadow-sm">
          <h1 className="font-[Plus_Jakarta_Sans] text-2xl font-bold text-[#0e1a2b]">
            Select Your Account Type
          </h1>
          <p className="text-sm text-[#64748b]">
            Choose how you plan to use EstateHub with your Google account.
          </p>

          {error && (<div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>)}

          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => setSelectedRole('CUSTOMER')} className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold cursor-pointer ${selectedRole === 'CUSTOMER'
                ? 'border-[#0f8b6d] bg-emerald-50 text-[#0b6e56]'
                : 'border-[#e3e8f0] text-[#475569]'}`}>
              <UserRound className="h-4 w-4"/>
              Customer
            </button>
            <button type="button" onClick={() => setSelectedRole('AGENT')} className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold cursor-pointer ${selectedRole === 'AGENT'
                ? 'border-[#0f8b6d] bg-emerald-50 text-[#0b6e56]'
                : 'border-[#e3e8f0] text-[#475569]'}`}>
              <Building2 className="h-4 w-4"/>
              Property Agent
            </button>
          </div>

          <Button type="submit" variant="accent" size="lg" loading={submitting} className="w-full">
            Continue to EstateHub
          </Button>
        </form>
      </div>);
    }

    if (status === 'link_required') {
        return (<div className="mx-auto flex max-w-md items-center justify-center px-4 py-16">
        <form onSubmit={handleLinkSubmit} className="w-full space-y-4 rounded-2xl border border-[#e3e8f0] bg-white p-8 shadow-sm">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <Link2 className="h-5 w-5"/>
          </div>
          <h1 className="font-[Plus_Jakarta_Sans] text-2xl font-bold text-[#0e1a2b]">
            Confirm Account Linking
          </h1>
          <p className="text-sm text-[#64748b]">
            An existing password account was found for <strong>{email}</strong>. Enter your
            EstateHub password once to safely link Google sign-in.
          </p>

          {error && (<div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>)}

          <Input label="Existing Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your EstateHub password"/>

          <Button type="submit" variant="primary" size="lg" loading={submitting} className="w-full">
            Link Google Account
          </Button>
        </form>
      </div>);
    }

    if (status === 'error' || error) {
        return (<div className="mx-auto flex max-w-md items-center justify-center px-4 py-16">
        <div className="w-full space-y-4 rounded-2xl border border-[#e3e8f0] bg-white p-8 text-center shadow-sm">
          <ShieldAlert className="mx-auto h-10 w-10 text-[#dc2626]"/>
          <h1 className="font-[Plus_Jakarta_Sans] text-xl font-bold text-[#0e1a2b]">
            Google Sign-In Failed
          </h1>
          <p className="text-sm text-[#64748b]">{error || 'Unable to verify Google identity.'}</p>
          <Link to="/login" className="inline-flex rounded-lg bg-[#0e1a2b] px-5 py-2.5 text-sm font-semibold text-white">
            Back to Sign In
          </Link>
        </div>
      </div>);
    }

    return (<div className="mx-auto max-w-md px-4 py-20 text-center">
      <p className="text-sm font-medium text-[#64748b]">Completing Google authentication...</p>
    </div>);
}
