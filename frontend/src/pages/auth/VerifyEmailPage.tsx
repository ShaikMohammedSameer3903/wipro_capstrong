import { useEffect, useState } from 'react';
import { CheckCircle2, MailWarning } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { verifyEmailToken } from '../../services/authService';

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [state, setState] = useState<'loading' | 'success' | 'error'>(
    token ? 'loading' : 'error'
  );
  const [message, setMessage] = useState(
    token ? 'Verifying your email address...' : 'Missing verification token.'
  );

  useEffect(() => {
    if (!token) return;
    let active = true;
    verifyEmailToken(token)
      .then((res) => {
        if (!active) return;
        setState('success');
        setMessage(res.message);
      })
      .catch((err) => {
        if (!active) return;
        setState('error');
        setMessage(err instanceof Error ? err.message : 'Verification link is invalid or expired.');
      });
    return () => {
      active = false;
    };
  }, [token]);

  return (
    <div className="mx-auto flex max-w-md items-center justify-center px-4 py-16">
      <div className="w-full space-y-4 rounded-2xl border border-[#e3e8f0] bg-white p-8 text-center shadow-sm">
        {state === 'success' ? (
          <CheckCircle2 className="mx-auto h-11 w-11 text-[#16a34a]" />
        ) : (
          <MailWarning className="mx-auto h-11 w-11 text-[#0e1a2b]" />
        )}
        <h1 className="font-[Plus_Jakarta_Sans] text-2xl font-bold text-[#0e1a2b]">
          Email Verification
        </h1>
        <p className="text-sm text-[#475569]">{message}</p>
        <Link
          to="/login"
          className="inline-flex rounded-lg bg-[#0e1a2b] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Proceed to Sign In
        </Link>
      </div>
    </div>
  );
}
