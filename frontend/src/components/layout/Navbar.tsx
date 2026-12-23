import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useQuery } from '@tanstack/react-query';
import { gsap } from 'gsap';
import { ArrowRight, Bell, LogOut, Menu, ShieldCheck, X } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { getUnreadNotificationCount } from '../../services/notificationService';
import { cn } from '../../utils/cn';
import { Button } from '../common/Button';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/buy', label: 'Buy' },
  { to: '/rent', label: 'Rent' },
  { to: '/search', label: 'Search' },
  { to: '/agents', label: 'Agents' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

const AUTH_API_BASE =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:9001/api/auth';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const { user, clearSession } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const { data: unreadCount = 0 } = useQuery({
    queryKey: ['unread-notification-count', user?.email],
    queryFn: getUnreadNotificationCount,
    enabled: Boolean(user),
    retry: false,
  });

  useEffect(() => {
    if (!mobileOpen) return;
    const reduce =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sheetEl = sheetRef.current;
    closeBtnRef.current?.focus();

    let ctx: gsap.Context | null = null;
    if (!reduce && sheetEl) {
      ctx = gsap.context(() => {
        gsap
          .timeline()
          .fromTo(sheetEl, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'power2.out' })
          .fromTo(
            '.eh-sheet-nav a, .eh-sheet-footer > *',
            { y: 24, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.65, ease: 'expo.out', stagger: 0.045 },
            0.08
          );
      }, sheetEl);
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      ctx?.revert();
    };
  }, [mobileOpen]);

  async function handleSignOut() {
    try {
      await fetch(`${AUTH_API_BASE}/logout`, {
        method: 'POST',
        credentials: 'include',
      });
    } catch {
      // Clear local session even if server logout fails
    }
    clearSession();
    setMobileOpen(false);
    showToast('Signed out successfully.', 'info');
    navigate('/');
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#e3e8f0] bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link to="/" className="flex items-center shrink-0">
          <img
            src="/logo.png"
            alt="EstateHub — Vijayawada Real Estate"
            className="h-10 w-auto object-contain sm:h-11"
          />
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'relative rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'font-semibold text-[#0e1a2b] after:absolute after:inset-x-3 after:bottom-0.5 after:h-0.5 after:rounded-full after:bg-[#1667c8]'
                    : 'text-[#3f4d63] hover:bg-slate-100 hover:text-[#0e1a2b]'
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          {user ? (
            <>
              <Link
                to={
                  user.role === 'ADMIN'
                    ? '/admin/audit-logs'
                    : user.role === 'AGENT'
                      ? '/agent/notifications'
                      : '/customer/notifications'
                }
                aria-label="Notifications"
                className="relative inline-flex items-center justify-center rounded-lg border border-[#e3e8f0] bg-[#f6f8fc] p-2 text-[#0e1a2b] hover:bg-slate-100"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#1667c8] px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </Link>
              <Link
                to={
                  user.role === 'ADMIN'
                    ? '/admin/dashboard'
                    : user.role === 'AGENT'
                      ? '/agent/dashboard'
                      : '/customer/dashboard'
                }
                className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#1667c8] hover:bg-blue-100"
              >
                Dashboard
              </Link>
              <Link
                to="/auth"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#e3e8f0] bg-[#f6f8fc] px-3 py-1.5 text-xs font-semibold text-[#0e1a2b] hover:bg-slate-100"
              >
                <ShieldCheck className="h-4 w-4 text-[#1667c8]" />
                <span>{user.username}</span>
                <span className="rounded bg-[#0e1a2b]/10 px-1.5 py-0.5 text-[10px] uppercase text-[#0e1a2b]">
                  {user.role}
                </span>
              </Link>
              <Button variant="outline" size="sm" onClick={handleSignOut}>
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </Button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg px-3.5 py-2 text-sm font-semibold text-[#0e1a2b] transition hover:bg-slate-100"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1667c8] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0f52a6]"
              >
                Register
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </>
          )}
        </div>

        <button
          ref={menuBtnRef}
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#0e1a2b]/15 bg-white/80 text-[#0e1a2b] lg:hidden"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-sheet"
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
    </header>

      {mobileOpen &&
        createPortal(
          <div
            ref={sheetRef}
            id="mobile-nav-sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile menu"
            className="eh-sheet lg:hidden"
          >
            <div className="flex items-center justify-between">
              <img
                src="/logo.png"
                alt="EstateHub"
                className="h-10 w-auto object-contain"
              />
              <button
                ref={closeBtnRef}
                type="button"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#0e1a2b]/15 text-[#0e1a2b]"
                aria-label="Close navigation menu"
                onClick={() => {
                  setMobileOpen(false);
                  menuBtnRef.current?.focus();
                }}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav aria-label="Mobile navigation" className="eh-sheet-nav mt-8 flex flex-col">
              {NAV_LINKS.map((item, idx) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                >
                  <small>{String(idx + 1).padStart(2, '0')}</small>
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </nav>

            <div className="eh-sheet-footer mt-auto flex flex-col gap-3">
              <p className="text-xs font-medium text-[#6b778a]">
                Verified Homes &amp; Sites · Vijayawada
              </p>
              {user ? (
                <>
                  <Link
                    to={
                      user.role === 'ADMIN'
                        ? '/admin/dashboard'
                        : user.role === 'AGENT'
                          ? '/agent/dashboard'
                          : '/customer/dashboard'
                    }
                    onClick={() => setMobileOpen(false)}
                    className="flex h-12 items-center justify-between rounded-full bg-[#1667c8] px-5 text-sm font-semibold text-white"
                  >
                    <span>{user.username} — Dashboard</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Button variant="outline" onClick={handleSignOut}>
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </Button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex h-12 items-center justify-center rounded-full border border-[#0e1a2b]/20 text-sm font-semibold text-[#0e1a2b]"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex h-12 items-center justify-center rounded-full bg-[#1667c8] text-sm font-semibold text-white"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
