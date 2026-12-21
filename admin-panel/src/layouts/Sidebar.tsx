import { Link, useLocation } from 'react-router-dom';
import { ROUTES } from '../constants';
import type { SidebarProps } from './types';
import appLogo from '../assets/logo.png';
import {
  LayoutDashboard,
  Upload,
  ChevronLeft,
  ChevronRight,
  LogOut,
  CreditCard,
  Users,
  UserCog,
} from 'lucide-react';

const Sidebar = ({ isOpen, toggleSidebar }: SidebarProps) => {
  const location = useLocation();

  const links = [
    { name: 'Dashboard', path: ROUTES.DASHBOARD, icon: <LayoutDashboard size={19} /> },
    { name: 'Referral Activities', path: ROUTES.REFERRAL_ACTIVITIES, icon: <Users size={19} /> },
    { name: 'Payments', path: ROUTES.PAYMENT_REQUESTS, icon: <CreditCard size={19} /> },
    { name: 'Upload Place', path: ROUTES.UPLOAD_PLACE, icon: <Upload size={19} /> },
    { name: 'Profile', path: ROUTES.PROFILE, icon: <UserCog size={19} /> },
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.href = ROUTES.LOGIN;
  };

  return (
    <aside
      className={`sidebar ${!isOpen ? 'closed' : ''}`}
      style={{
        width: isOpen ? '248px' : '72px',
        display: 'flex',
        flexDirection: 'column',
        height: '100dvh',
      }}
    >
      <div
        className="sidebar-header"
        style={{
          justifyContent: isOpen ? 'space-between' : 'center',
          padding: isOpen ? '0 1.25rem' : '0',
        }}
      >
        {isOpen && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <img
              src={appLogo}
              alt="AiGaido logo"
              width={30}
              height={30}
              style={{
                width: '30px',
                height: '30px',
                aspectRatio: '1',
                borderRadius: '8px',
                objectFit: 'cover',
                display: 'block',
                flexShrink: 0,
              }}
            />
            <h2
              style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0, letterSpacing: '-0.01em' }}
            >
              AiGaido
            </h2>
          </div>
        )}
        <button
          onClick={toggleSidebar}
          aria-label={isOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: '#94a3b8',
            display: 'flex',
            alignItems: 'center',
            padding: '4px',
            borderRadius: '6px',
          }}
        >
          {isOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
        </button>
      </div>

      <nav className="sidebar-nav" style={{ flex: 1 }}>
        {links.map((link) => {
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              className={`sidebar-link ${isActive ? 'active' : ''}`}
              style={{
                padding: isOpen ? '0.7rem 0.9rem' : '0.7rem',
                justifyContent: isOpen ? 'flex-start' : 'center',
              }}
              title={!isOpen ? link.name : undefined}
            >
              <span
                className="icon"
                style={{
                  marginRight: isOpen ? '0.75rem' : '0',
                  transition: 'margin 0.25s ease',
                }}
              >
                {link.icon}
              </span>
              <span
                className="text"
                style={{
                  opacity: isOpen ? 1 : 0,
                  maxWidth: isOpen ? '200px' : '0px',
                  overflow: 'hidden',
                  transition: 'opacity 0.25s ease, max-width 0.25s ease',
                }}
              >
                {link.name}
              </span>
            </Link>
          );
        })}
      </nav>

      <div style={{ padding: '0.75rem', borderTop: '1px solid var(--sidebar-border)' }}>
        <button
          onClick={handleLogout}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: '#f87171',
            display: 'flex',
            alignItems: 'center',
            width: '100%',
            padding: '0.7rem 0.85rem',
            justifyContent: isOpen ? 'flex-start' : 'center',
            transition: 'background-color 0.2s ease',
            borderRadius: '8px',
            overflow: 'hidden',
          }}
          onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)')}
          onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          title={!isOpen ? 'Logout' : undefined}
        >
          <LogOut
            size={19}
            style={{
              marginRight: isOpen ? '0.75rem' : '0',
              flexShrink: 0,
              transition: 'margin 0.25s ease',
            }}
          />
          <span
            style={{
              fontWeight: 500,
              fontSize: '0.925rem',
              whiteSpace: 'nowrap',
              opacity: isOpen ? 1 : 0,
              maxWidth: isOpen ? '200px' : '0px',
              overflow: 'hidden',
              transition: 'opacity 0.25s ease, max-width 0.25s ease',
            }}
          >
            Logout
          </span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
