import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import NotificationBell from './NotificationBell';
import EsoLogo from './EsoLogo';

/**
 * Navbar Component
 * Implements responsive navigation with accessibility features
 * Requirements: 22.1-22.7, 30.1-30.7
 */
function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();

  // Don't show navbar on landing/auth pages
  const pathname = location.pathname;
  const isAuthPage = pathname === '/landing' || pathname === '/register' || pathname === '/login';

  const isActive = (path) => pathname === path || (path === '/circles' && pathname.startsWith('/circles/'));
  const navLinkClass = (path) =>
    `relative px-2.5 py-1.5 text-[11px] tracking-[0.2em] uppercase transition-all duration-200 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${
      isActive(path)
        ? 'text-[#FAF6F0] font-semibold'
        : 'text-white/55 hover:text-[#FAF6F0] font-medium'
    }`;

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMobileMenuOpen]);

  // Close mobile menu on escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isMobileMenuOpen]);

  if (isAuthPage) {
    return null;
  }

  return (
    <nav 
      className="fixed top-0 left-0 right-0 z-50 h-14 font-mono"
      style={{ 
        background: 'rgba(7, 7, 11, 0.88)', 
        backdropFilter: 'blur(22px)',
        WebkitBackdropFilter: 'blur(22px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
        boxShadow: '0 8px 30px rgba(0, 0, 0, 0.45)',
      }}
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="container mx-auto px-4 sm:px-6 h-full">
        <div className="flex items-center justify-between h-full">
          {/* Logo */}
          <Link 
            to="/home" 
            className="flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded py-1 transition-opacity hover:opacity-90"
            aria-label="ESO home"
          >
            <EsoLogo className="h-8 sm:h-9 w-auto object-contain" />
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-6 lg:gap-8" role="menubar">
            <Link to="/home" className={navLinkClass('/home')} role="menuitem">
              Home
              {isActive('/home') && (
                <span className="absolute left-2.5 right-2.5 -bottom-[11px] h-[1.5px] rounded-full bg-gradient-to-r from-transparent via-[#E7DED5] to-transparent" />
              )}
            </Link>
            <Link to="/circles" data-tour="circles" className={navLinkClass('/circles')} role="menuitem">
              Circles
              {isActive('/circles') && (
                <span className="absolute left-2.5 right-2.5 -bottom-[11px] h-[1.5px] rounded-full bg-gradient-to-r from-transparent via-[#DB762E] to-transparent" />
              )}
            </Link>
            {isAuthenticated && (
              <Link to="/create" data-tour="create" className={navLinkClass('/create')} role="menuitem" title="Create Post">
                Create
                {isActive('/create') && (
                  <span className="absolute left-2.5 right-2.5 -bottom-[11px] h-[1.5px] rounded-full bg-gradient-to-r from-transparent via-[#E7DED5] to-transparent" />
                )}
              </Link>
            )}
            <Link to="/support" className={navLinkClass('/support')} role="menuitem">
              Support
              {isActive('/support') && (
                <span className="absolute left-2.5 right-2.5 -bottom-[11px] h-[1.5px] rounded-full bg-gradient-to-r from-transparent via-[#E7DED5] to-transparent" />
              )}
            </Link>
          </div>

          {/* User Info / Auth */}
          <div className="hidden md:flex items-center gap-3 lg:gap-4">
            {user?.role === 'admin' && (
              <Link to="/admin" className={navLinkClass('/admin')} role="menuitem" title="Admin Dashboard">
                Admin
              </Link>
            )}
            <Link to="/about" className={navLinkClass('/about')} role="menuitem">
              About Us
              {isActive('/about') && (
                <span className="absolute left-2.5 right-2.5 -bottom-[11px] h-[1.5px] rounded-full bg-gradient-to-r from-transparent via-[#E7DED5] to-transparent" />
              )}
            </Link>
            <span className="h-4 w-px bg-white/[0.08]" aria-hidden="true" />
            {isAuthenticated && <NotificationBell />}
            {isAuthenticated ? (
              <Link
                to="/profile"
                data-tour="profile"
                className="relative w-8 h-8 rounded-full bg-[#0d0d14] flex items-center justify-center transition-all hover:scale-105"
                style={{
                  border: isActive('/profile') ? '1px solid rgba(219, 118, 46, 0.7)' : '1px solid rgba(255, 255, 255, 0.14)',
                  boxShadow: isActive('/profile') ? '0 0 14px rgba(219, 118, 46, 0.3)' : '0 2px 10px rgba(0, 0, 0, 0.45)',
                }}
                aria-label={`Profile: ${user?.username || 'User'}`}
              >
                <span className="text-[#DB762E] text-xs font-bold relative z-10">
                  {(user?.username || 'U').charAt(0).toUpperCase()}
                </span>
              </Link>
            ) : (
              <Link
                to="/register"
                className="px-3.5 py-1.5 rounded-full text-[11px] tracking-[0.18em] uppercase font-semibold transition-all hover:opacity-90"
                style={{ background: '#ffffff', color: '#0a0a0e', border: 'none' }}
              >
                Join
              </Link>
            )}
          </div>

          {/* Mobile Hamburger Menu - Increased touch target */}
          <button
            onClick={toggleMobileMenu}
            data-tour="mobile-menu"
            className="md:hidden focus:outline-none focus:ring-2 focus:ring-offset-2 rounded p-2 min-h-touch min-w-touch flex items-center justify-center text-white focus:ring-white/50 focus:ring-offset-black"
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-menu"
          >
            {isMobileMenuOpen ? (
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile Menu - Full screen overlay */}
        {isMobileMenuOpen && (
          <>
            {/* Backdrop */}
            <div 
              className="md:hidden fixed inset-0 top-14 z-40"
              style={{ background: 'rgba(0, 0, 0, 0.8)' }}
              onClick={() => setIsMobileMenuOpen(false)}
              aria-hidden="true"
            />
            
            {/* Menu content */}
            <div 
              id="mobile-menu"
              className="md:hidden fixed top-14 left-0 right-0 z-50 shadow-2xl"
              style={{
                background: 'rgba(10, 10, 10, 0.98)',
                backdropFilter: 'blur(20px)',
                maxHeight: 'calc(100vh - 3.5rem)',
                overflowY: 'auto'
              }}
              role="menu"
            >
              <div className="flex flex-col space-y-1 p-4">
                <Link
                  to="/home"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="py-3 px-4 rounded-lg transition-colors duration-200 text-base font-medium text-white/80 hover:text-white hover:bg-white/10"
                  role="menuitem"
                >
                  Home
                </Link>
                <Link
                  to="/circles"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="py-3 px-4 rounded-lg transition-colors duration-200 text-base font-medium text-white/80 hover:text-white hover:bg-white/10"
                  role="menuitem"
                >
                  Circles
                </Link>
                {isAuthenticated && (
                  <>
                    <Link
                      to="/create"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="py-3 px-4 rounded-lg transition-colors duration-200 text-base font-medium text-white/80 hover:text-white hover:bg-white/10"
                      role="menuitem"
                    >
                      Create
                    </Link>
                  </>
                )}
                <Link
                  to="/support"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="py-3 px-4 rounded-lg transition-colors duration-200 text-base font-medium text-white/80 hover:text-white hover:bg-white/10"
                  role="menuitem"
                >
                  Support
                </Link>
                <Link
                  to="/about"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="py-3 px-4 rounded-lg transition-colors duration-200 text-base font-medium text-white/80 hover:text-white hover:bg-white/10"
                  role="menuitem"
                >
                  About Us
                </Link>
                
                {user?.role === 'admin' && (
                  <>
                    <div className="border-t my-2 border-white/10"></div>
                    <Link
                      to="/admin"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="py-3 px-4 rounded-lg transition-colors duration-200 text-base font-medium text-white/80 hover:text-white hover:bg-white/10"
                      role="menuitem"
                    >
                      Admin Dashboard
                    </Link>
                  </>
                )}
                
                <div className="border-t my-2 border-white/10"></div>
                
                {isAuthenticated ? (
                  <Link
                    to="/profile"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center space-x-3 py-3 px-4 rounded-lg transition-colors duration-200 text-white hover:bg-white/10"
                    role="menuitem"
                    aria-label={`Profile: ${user?.username || 'User'}`}
                  >
                    <div 
                      className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 bg-black border border-gray-700/40"
                    >
                      <span className="text-[#D97757] text-sm font-bold">
                        {(user?.username || 'U').charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <span className="text-base font-medium">
                      {user?.username || 'User'}
                    </span>
                  </Link>
                ) : (
                  <Link
                    to="/register"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="py-3 px-4 rounded-lg transition-colors duration-200 text-base font-medium text-[#D97757] hover:text-[#D97757]/80 hover:bg-white/10"
                    role="menuitem"
                  >
                    Join ESO
                  </Link>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
