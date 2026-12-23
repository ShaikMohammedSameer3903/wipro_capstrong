import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, MailCheck, MailWarning, Send } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { resendVerificationEmail, verifyEmailToken } from '../../services/authService';

function toRelativeVerifyRoute(verificationUrl) {
    if (!verificationUrl)
        return null;
    try {
        const parsed = new URL(verificationUrl);
        return `${parsed.pathname}${parsed.search}`;
    }
    catch {
        return verificationUrl.startsWith('/') ? verificationUrl : null;
    }
}

export default function VerifyEmailPage() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token') || '';
    const { user, setSessionUser } = useAuth();
    const { showToast } = useToast();

    const [state, setState] = useState(token ? 'loading' : 'idle');
    const [message, setMessage] = useState(token
        ? 'Verifying your email address...'
        : 'Enter your verification token below or request a fresh verification link.');
    const [manualToken, setManualToken] = useState('');
    const [resendEmail, setResendEmail] = useState(user?.email || '');
    const [resending, setResending] = useState(false);
    const [localPreviewRoute, setLocalPreviewRoute] = useState(null);

    const markVerifiedLocally = useCallback(() => {
        if (user && !user.emailVerified) {
            const remember = Boolean(localStorage.getItem('authUser'));
            setSessionUser({ ...user, emailVerified: true }, remember);
        }
    }, [setSessionUser, user]);

    useEffect(() => {
        if (!token) {
            return;
        }
        let active = true;
        verifyEmailToken(token)
            .then((res) => {
            if (!active)
                return;
            setState('success');
            setMessage(res.message);
            markVerifiedLocally();
        })
            .catch((err) => {
            if (!active)
                return;
            setState('error');
            setMessage(err instanceof Error ? err.message : 'Verification link is invalid or expired.');
        });
        return () => {
            active = false;
        };
    }, [markVerifiedLocally, token]);

    async function handleManualVerify(e) {
        e.preventDefault();
        if (!manualToken.trim()) {
            showToast('Enter a verification token.', 'error');
            return;
        }
        setState('loading');
        try {
            const res = await verifyEmailToken(manualToken.trim());
            setState('success');
            setMessage(res.message);
            markVerifiedLocally();
            showToast('Email verified successfully!', 'success');
        }
        catch (err) {
            setState('error');
            setMessage(err instanceof Error ? err.message : 'Invalid or expired verification token.');
        }
    }

    async function handleResend(e) {
        e.preventDefault();
        const targetEmail = resendEmail.trim() || user?.email || '';
        if (!user?.accessToken && !targetEmail) {
            showToast('Enter your registered email address.', 'error');
            return;
        }
        setResending(true);
        try {
            const res = await resendVerificationEmail(targetEmail);
            showToast(res.message || 'Verification link prepared.', 'success');
            setLocalPreviewRoute(toRelativeVerifyRoute(res.verificationUrl));
        }
        catch (err) {
            showToast(err instanceof Error ? err.message : 'Unable to send verification email.', 'error');
        }
        finally {
            setResending(false);
        }
    }

    return (<div className="mx-auto flex max-w-lg items-center justify-center px-4 py-14">
      <div className="w-full space-y-5 rounded-2xl border border-[#e3e8f0] bg-white p-8 shadow-sm">
        <div className="text-center space-y-2">
          {state === 'success' ? (<CheckCircle2 className="mx-auto h-11 w-11 text-[#16a34a]"/>) : state === 'error' ? (<MailWarning className="mx-auto h-11 w-11 text-[#dc2626]"/>) : (<MailCheck className="mx-auto h-11 w-11 text-[#1667c8]"/>)}
          <h1 className="font-[Plus_Jakarta_Sans] text-2xl font-bold text-[#0e1a2b]">
            Email Verification
          </h1>
          <p className="text-sm text-[#475569]">{message}</p>
        </div>

        {state !== 'success' && (<>
            {!token && (<form onSubmit={handleManualVerify} className="space-y-3 border-t border-slate-100 pt-4">
                <Input label="Verification Token" value={manualToken} onChange={(e) => setManualToken(e.target.value)} placeholder="Paste the token from your verification link"/>
                <Button type="submit" variant="primary" className="w-full">
                  Verify Token
                </Button>
              </form>)}

            <form onSubmit={handleResend} className="space-y-3 border-t border-slate-100 pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748b]">
                Need a new verification link?
              </p>
              {!user?.accessToken && (<Input label="Registered Email" type="email" value={resendEmail} onChange={(e) => setResendEmail(e.target.value)} placeholder="name@example.com"/>)}
              <Button type="submit" variant="outline" loading={resending} className="w-full">
                <Send className="h-4 w-4"/>
                Resend Verification Email
              </Button>
            </form>

            {localPreviewRoute && (<div className="rounded-xl border border-blue-200 bg-blue-50 p-3.5 text-left text-xs text-[#0e1a2b] space-y-2">
                <p className="font-semibold">
                  Verification link ready (SMTP not configured in this environment):
                </p>
                <Link to={localPreviewRoute} className="inline-flex rounded-lg bg-[#1667c8] px-3.5 py-2 font-semibold text-white hover:bg-[#0f52a6]">
                  Verify Email Now
                </Link>
              </div>)}
          </>)}

        <div className="pt-2 text-center">
          <Link to={user ? '/' : '/login'} className="inline-flex rounded-lg bg-[#0e1a2b] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1e293b]">
            {user ? 'Return to EstateHub' : 'Proceed to Sign In'}
          </Link>
        </div>
      </div>
    </div>);
}
