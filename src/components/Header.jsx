import React, { useState, useRef, useEffect } from 'react';
import { Bell, ChevronRight, Menu } from 'lucide-react';
import { getInitials } from '../utils/storage.js';

const PAGE_META = {
  dashboard: { title: 'Dashboard', breadcrumb: [] },
  analyzer: { title: 'Analyze Resume', breadcrumb: ['Dashboard'] },
  results: { title: 'Analysis Results', breadcrumb: ['Dashboard', 'Analyze Resume'] },
  history: { title: 'Analysis History', breadcrumb: ['Dashboard'] },
  tips: { title: 'Resume Tips', breadcrumb: ['Dashboard'] },
  settings: { title: 'Settings', breadcrumb: ['Dashboard'] },
};

export default function Header({
  activePage,
  onNavigate,
  onOpenMobileMenu,
  userSettings,
  currentUser,
  recentAnalyses,
}) {
  const [showNotifications, setShowNotifications] = useState(false);
  const popoverRef = useRef(null);

  const meta = PAGE_META[activePage] || PAGE_META.dashboard;
  const initials = getInitials(currentUser?.fullName || userSettings?.displayName);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (popoverRef.current && !popoverRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    }
    if (showNotifications) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [showNotifications]);

  const handleBreadcrumbClick = (label) => {
    if (label === 'Dashboard') onNavigate('dashboard');
    if (label === 'Analyze Resume') onNavigate('analyzer');
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <div className="topbar-title-group">
          {meta.breadcrumb.length > 0 && (
            <nav className="breadcrumbs" aria-label="Breadcrumb">
              {meta.breadcrumb.map((crumb) => (
                <React.Fragment key={crumb}>
                  <button
                    type="button"
                    className="breadcrumb-link"
                    onClick={() => handleBreadcrumbClick(crumb)}
                  >
                    {crumb}
                  </button>
                  <ChevronRight size={13} aria-hidden="true" />
                </React.Fragment>
              ))}
              <span>{meta.title}</span>
            </nav>
          )}
          <h1 className="topbar-title">{meta.title}</h1>
        </div>
      </div>

      <div className="topbar-right" ref={popoverRef}>
        <button
          type="button"
          className="icon-btn"
          onClick={() => setShowNotifications((prev) => !prev)}
          aria-label="Toggle activity notifications"
          aria-expanded={showNotifications}
        >
          <Bell size={18} />
          {recentAnalyses.length > 0 && <span className="notification-dot" />}
        </button>

        <button
          type="button"
          className="avatar-circle"
          onClick={() => onNavigate('settings')}
          aria-label="Go to Settings"
          title="Profile & Settings"
          style={{ border: 'none' }}
        >
          {initials}
        </button>

        {showNotifications && (
          <div className="notification-popover" role="region" aria-label="Notifications">
            <div className="notification-header">
              <span>Local Activity</span>
              <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                Browser Storage
              </span>
            </div>
            <div className="notification-list">
              {recentAnalyses.length === 0 ? (
                <div className="notification-item">
                  <strong>Ready to analyze</strong>
                  Upload a PDF or TXT resume on the Analyzer page to get your first match report.
                </div>
              ) : (
                recentAnalyses.slice(0, 3).map((item) => (
                  <div key={item.id} className="notification-item">
                    <strong>
                      {item.jobTitle} — {item.matchScore}%
                    </strong>
                    {item.matchedSkills.length} matched, {item.missingSkills.length} missing skills
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
