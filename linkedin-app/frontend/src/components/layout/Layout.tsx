import React, { useState, useEffect, useRef } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { notificationService } from '../../services';
import Avatar from '../common/Avatar';
import './Layout.css';

const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [unreadCount, setUnreadCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    notificationService.getUnreadCount()
      .then(d => setUnreadCount(d.count))
      .catch(() => {});
    const interval = setInterval(() => {
      notificationService.getUnreadCount()
        .then(d => setUnreadCount(d.count))
        .catch(() => {});
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node))
        setShowUserMenu(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
  };

  const isActive = (path: string) => location.pathname.startsWith(path);

  return (
    <div className="layout">
      <nav className="navbar">
        <div className="navbar-inner">
          <div className="navbar-left">
            <Link to="/feed" className="navbar-logo">
              <svg viewBox="0 0 24 24" fill="currentColor" width="28" height="28">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
              </svg>
              <span>LinkedIn</span>
            </Link>
            <form className="navbar-search" onSubmit={handleSearch}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
              <input
                value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search people, jobs..." />
            </form>
          </div>

          <div className="navbar-nav">
            <Link to="/feed" className={`nav-item ${isActive('/feed') ? 'active' : ''}`}>
              <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
              </svg>
              <span>Home</span>
            </Link>
            <Link to="/connections" className={`nav-item ${isActive('/connections') ? 'active' : ''}`}>
              <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
              </svg>
              <span>Network</span>
            </Link>
            <Link to="/jobs" className={`nav-item ${isActive('/jobs') ? 'active' : ''}`}>
              <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                <path d="M20 6h-2.18c.07-.44.18-.88.18-1.36C18 2.98 16.02 1 13.64 1c-1.3 0-2.56.56-3.44 1.56L10 3l-.2-.44C8.9 1.56 7.64 1 6.36 1 3.98 1 2 2.98 2 5.36c0 .48.11.92.18 1.36H0v14c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2z"/>
              </svg>
              <span>Jobs</span>
            </Link>
            <Link to="/notifications" className={`nav-item ${isActive('/notifications') ? 'active' : ''}`}>
              <div className="nav-icon-wrap">
                <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                  <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/>
                </svg>
                {unreadCount > 0 && <span className="notif-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>}
              </div>
              <span>Notifications</span>
            </Link>
          </div>

          <div className="navbar-user" ref={menuRef}>
            <button className="user-menu-btn" onClick={() => setShowUserMenu(!showUserMenu)}>
              <Avatar user={user!} size="sm" />
              <span className="user-menu-name">{user?.firstName}</span>
              <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14">
                <path d="M7 10l5 5 5-5z"/>
              </svg>
            </button>
            {showUserMenu && (
              <div className="user-dropdown">
                <Link to={`/profile/${user?.id}`} className="dropdown-item" onClick={() => setShowUserMenu(false)}>
                  <Avatar user={user!} size="sm" />
                  <div>
                    <div className="font-semibold">{user?.firstName} {user?.lastName}</div>
                    <div className="text-xs text-muted">{user?.headline || 'View profile'}</div>
                  </div>
                </Link>
                <div className="dropdown-divider" />
                <button className="dropdown-item" onClick={() => { logout(); navigate('/login'); }}>
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
