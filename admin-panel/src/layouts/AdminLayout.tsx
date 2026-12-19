import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import type { AdminLayoutProps } from './types';
import { ROUTES } from '../constants';
import { Menu } from 'lucide-react';

const PAGE_TITLES: Record<string, string> = {
  [ROUTES.DASHBOARD]: 'Dashboard',
  [ROUTES.UPLOAD_PLACE]: 'Upload Place',
  [ROUTES.PAYMENT_REQUESTS]: 'Payment Requests',
  [ROUTES.REFERRAL_ACTIVITIES]: 'Referral Activities',
};

const AdminLayout = ({ children }: AdminLayoutProps) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      setIsSidebarOpen(!mobile);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const pageTitle = location.pathname.startsWith('/users/')
    ? 'User Profile'
    : (PAGE_TITLES[location.pathname] ?? 'Admin Panel');

  return (
    <div className="layout-container">
      <Sidebar isOpen={isSidebarOpen} toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
      <div className="main-content">
        <header className="header" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {isMobile && (
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                aria-label="Toggle navigation menu"
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--text-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '4px',
                }}
              >
                <Menu size={22} />
              </button>
            )}
            <h1
              style={{
                fontSize: 'clamp(1.1rem, 1.8vw, 1.35rem)',
                margin: 0,
                fontWeight: 700,
                color: 'var(--text-primary)',
                letterSpacing: '-0.02em',
              }}
            >
              {pageTitle}
            </h1>
          </div>
        </header>
        <main className="main-scroll-area">{children}</main>
      </div>

      {isMobile && isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.5)', zIndex: 45 }}
        />
      )}
    </div>
  );
};

export default AdminLayout;
