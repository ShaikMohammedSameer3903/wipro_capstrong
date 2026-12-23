import { useRef, useState } from 'react';
import { LogOut, MailWarning } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { usePageEntrance } from '../../hooks/usePageEntrance';
import { useToast } from '../../hooks/useToast';
import { logoutUser, resendVerificationEmail } from '../../services/authService';
import { cn } from '../../utils/cn';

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

export function DashboardLayout({ title, subtitle, navItems, children, }) {
    const layoutRef = useRef(null);
    usePageEntrance(layoutRef, '.eh-dash-panel');
    const { user, clearSession } = useAuth();
    const { showToast } = useToast();
    const navigate = useNavigate();
    const [sendingVerify, setSendingVerify] = useState(false);
    const [verifyPreviewRoute, setVerifyPreviewRoute] = useState(null);

    async function handleLogout() {
        await logoutUser();
        clearSession();
        showToast('Logged out successfully.', 'info');
        navigate('/login');
    }

    async function handleResendVerification() {
        if (!user?.email)
            return;
        setSendingVerify(true);
        try {
            const res = await resendVerificationEmail(user.email);
            showToast(res.message || 'Verification email sent.', 'success');
            setVerifyPreviewRoute(toRelativeVerifyRoute(res.verificationUrl));
        }
        catch (err) {
            showToast(err instanceof Error ? err.message : 'Unable to send verification email.', 'error');
        }
        finally {
            setSendingVerify(false);
        }
    }

    return (<div ref={layoutRef} className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="grid gap-6 lg:grid-cols-4">
        <aside className="eh-dash-panel h-fit rounded-2xl border border-[#e3e8f0] bg-white p-4 shadow-xs">
          <div className="border-b border-[#e3e8f0] pb-3">
            <h2 className="text-base font-bold text-[#0e1a2b]">{title}</h2>
            <p className="text-xs text-[#6b778a]">{subtitle}</p>
          </div>
          <nav className="mt-3 flex flex-col gap-1">
            {navItems.map((item) => (<NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => cn('flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 active:scale-[0.98]', isActive
                ? 'bg-[#1667c8] text-white shadow-xs'
                : 'text-[#3f4d63] hover:bg-[#f6f8fc] hover:text-[#0e1a2b]')}>
                {item.icon}
                <span>{item.label}</span>
              </NavLink>))}
          </nav>
          <div className="mt-4 border-t border-[#e3e8f0] pt-3">
            <button type="button" onClick={handleLogout} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 cursor-pointer">
              <LogOut className="h-4 w-4"/>
              <span>Logout</span>
            </button>
          </div>
        </aside>

        <div className="eh-dash-panel lg:col-span-3 space-y-6">
          {user && user.emailVerified === false && (<div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3.5 text-sm text-amber-950">
              <div className="flex items-start gap-2.5">
                <MailWarning className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"/>
                <div>
                  <p className="font-semibold">Verify your email address ({user.email})</p>
                  <p className="text-xs text-amber-800">
                    Confirm your email so you receive property enquiry alerts and site visit updates.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {verifyPreviewRoute ? (<Link to={verifyPreviewRoute} className="rounded-lg bg-[#1667c8] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0f52a6]">
                    Verify Email Now
                  </Link>) : (<button type="button" disabled={sendingVerify} onClick={handleResendVerification} className="rounded-lg bg-[#0e1a2b] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1e293b] disabled:opacity-60 cursor-pointer">
                    {sendingVerify ? 'Sending...' : 'Send Verification Email'}
                  </button>)}
              </div>
            </div>)}
          {children}
        </div>
      </div>
    </div>);
}
