import React from 'react';
import {
  LayoutDashboard,
  FileSearch,
  History,
  BookOpen,
  Settings,
  Sparkles,
  X,
  LogOut,
  LogIn,
} from 'lucide-react';
import { getInitials } from '../utils/storage.js';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'analyzer', label: 'Analyze Resume', icon: FileSearch },
  { id: 'history', label: 'Analysis History', icon: History },
  { id: 'tips', label: 'Resume Tips', icon: BookOpen },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({
  activePage,
  onNavigate,
  historyCount,
  userSettings,
  currentUser,
  onLogout,
  onOpenAuth,
  isOpen,
  onClose,
}) {
  const displayName =
    currentUser?.fullName || userSettings?.displayName || 'Student User';
  const initials = getInitials(displayName);

  const handleNavClick = (pageId) => {
    onNavigate(pageId);
    onClose();
  };

  return (
    <>
      <div
        className={`mobile-overlay ${isOpen ? 'visible' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`sidebar ${isOpen ? 'open' : ''}`}
        aria-label="Main navigation"
      >
        <div className="sidebar-top">
          <div className="brand">
            <button
              type="button"
              className="brand-link"
              onClick={() => handleNavClick('dashboard')}
            >
              <span className="brand-mark" aria-hidden="true">
                <Sparkles size={18} />
              </span>
              <span className="brand-text">
                <span className="brand-name">ResumeIQ</span>
                <span className="brand-tagline">Resume &amp; JD Matcher</span>
              </span>
            </button>

            <button
              type="button"
              className="sidebar-close-btn"
              onClick={onClose}
              aria-label="Close navigation menu"
            >
              <X size={18} />
            </button>
          </div>

          <nav className="sidebar-nav">
            <span className="nav-section-label">Workspace</span>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                activePage === item.id ||
                (activePage === 'results' && item.id === 'analyzer');

              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => handleNavClick(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <Icon size={18} aria-hidden="true" />
                  <span>{item.label}</span>
                  {item.id === 'history' && historyCount > 0 && (
                    <span className="nav-badge">{historyCount}</span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-footer" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <button
            type="button"
            className="sidebar-user-card"
            onClick={() => handleNavClick('settings')}
            aria-label="Open user settings"
          >
            <span className="avatar-circle" aria-hidden="true">
              {initials}
            </span>
            <span className="sidebar-user-meta">
              <span className="sidebar-user-name">{displayName}</span>
              <span className="sidebar-user-role">
                {currentUser
                  ? `@${currentUser.username} (${
                      currentUser.mode === 'supabase' ? 'Cloud DB' : 'Local'
                    })`
                  : 'Guest Mode'}
              </span>
            </span>
          </button>

          {currentUser ? (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ justifyContent: 'flex-start' }}
              onClick={() => {
                onClose();
                onLogout();
              }}
            >
              <LogOut size={15} aria-hidden="true" />
              <span>Logout</span>
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ justifyContent: 'flex-start' }}
              onClick={() => {
                onClose();
                onOpenAuth();
              }}
            >
              <LogIn size={15} aria-hidden="true" />
              <span>Sign In / Register</span>
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
