import { useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useToast } from '../../hooks/useToast';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

export function PublicLayout() {
    const { showToast } = useToast();
    const navigate = useNavigate();

    useEffect(() => {
        const handleSessionExpired = (event) => {
            if (event?.detail?.reason === 'timeout') {
                showToast('Your 3-hour login session has expired. Please sign in again.', 'info');
                navigate('/login');
            }
        };
        window.addEventListener('estatehub:session-expired', handleSessionExpired);
        return () => window.removeEventListener('estatehub:session-expired', handleSessionExpired);
    }, [navigate, showToast]);

    return (<div className="flex min-h-screen flex-col bg-[#f6f8fc] text-[#1e293b]">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>);
}
