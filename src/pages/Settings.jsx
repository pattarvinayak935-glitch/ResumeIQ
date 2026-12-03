import React, { useState, useRef } from 'react';
import {
  User,
  Sun,
  Moon,
  Trash2,
  Shield,
  Info,
  CheckCircle2,
  Download,
  Upload,
  AlertCircle,
  Database,
  LogOut,
  LogIn,
} from 'lucide-react';
import ConfirmModal from '../components/ConfirmModal.jsx';
import {
  getInitials,
  downloadBackupJson,
  importBackupIntoStorage,
} from '../utils/storage.js';
import {
  getSupabaseConfig,
  saveSupabaseConfigOverride,
} from '../utils/supabaseClient.js';

export default function Settings({
  userSettings,
  currentUser,
  onSaveSettings,
  onOpenAuth,
  onLogout,
  history,
  onImportHistory,
  onClearAllHistory,
}) {
  const [displayName, setDisplayName] = useState(
    currentUser?.fullName || userSettings?.displayName || 'Student User'
  );
  const [email, setEmail] = useState(
    currentUser?.email || userSettings?.email || 'student@college.edu'
  );
  const [savedNotice, setSavedNotice] = useState(false);
  const [showClearModal, setShowClearModal] = useState(false);
  const [backupStatus, setBackupStatus] = useState(null);
  const importInputRef = useRef(null);

  const dbInitial = getSupabaseConfig();
  const [dbUrl, setDbUrl] = useState(dbInitial.url);
  const [dbKey, setDbKey] = useState(dbInitial.anonKey);
  const [dbStatus, setDbStatus] = useState(null);

  const initials = getInitials(displayName);
  const historyCount = history.length;

  const handleProfileSubmit = (e) => {
    e.preventDefault();
    onSaveSettings({
      ...userSettings,
      displayName,
      email,
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleThemeChange = (theme) => {
    onSaveSettings({
      ...userSettings,
      displayName,
      email,
      theme,
    });
  };

  const handleSaveDb = (e) => {
    e.preventDefault();
    saveSupabaseConfigOverride(dbUrl, dbKey);
    const updated = getSupabaseConfig();
    setDbStatus({
      type: 'success',
      text: updated.configured
        ? 'Supabase database credentials saved! Sign up or log in to sync rows.'
        : 'Cleared custom Supabase credentials (using .env or LocalStorage).',
    });
  };

  const handleExportBackup = () => {
    downloadBackupJson(history, userSettings);
    setBackupStatus({
      type: 'success',
      text: `Exported ${historyCount} ${
        historyCount === 1 ? 'analysis' : 'analyses'
      } and settings to JSON.`,
    });
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const content = await file.text();
      const result = importBackupIntoStorage(content);
      onImportHistory(result.history, result.settings);
      if (result.settings) {
        setDisplayName(result.settings.displayName);
        setEmail(result.settings.email);
      }
      setBackupStatus({
        type: 'success',
        text: `Imported ${result.importedCount} ${
          result.importedCount === 1 ? 'analysis' : 'analyses'
        } from backup.`,
      });
    } catch (err) {
      setBackupStatus({
        type: 'error',
        text: err?.message || 'Unable to import backup file.',
      });
    }
  };

  return (
    <div className="page-stack">
      <div className="page-intro">
        <div>
          <h2 className="page-heading">Settings</h2>
          <p className="page-subheading">
            Manage your account, Supabase database connection, theme, and analysis backup.
          </p>
        </div>
      </div>

      <div className="settings-grid">
        {/* Left Column: Account & Profile */}
        <div className="page-stack">
          <section className="card" aria-labelledby="profile-settings-title">
            <div className="card-header">
              <div>
                <h3 id="profile-settings-title" className="card-title">
                  <User size={18} aria-hidden="true" />
                  <span>Account &amp; Profile</span>
                </h3>
                <p className="card-subtitle">
                  {currentUser
                    ? `Signed in as @${currentUser.username} (${
                        currentUser.mode === 'supabase'
                          ? 'Supabase Cloud DB'
                          : 'Local Account'
                      })`
                    : 'Currently browsing in Guest Mode (LocalStorage only).'}
                </p>
              </div>
              <span
                className="avatar-circle"
                style={{ width: '44px', height: '44px', fontSize: '0.95rem' }}
                aria-label={`Avatar initials ${initials}`}
              >
                {initials}
              </span>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginBottom: '18px', flexWrap: 'wrap' }}>
              {currentUser ? (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={onLogout}
                >
                  <LogOut size={15} aria-hidden="true" />
                  <span>Logout / Switch User</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={onOpenAuth}
                >
                  <LogIn size={15} aria-hidden="true" />
                  <span>Login / Create Account</span>
                </button>
              )}
            </div>

            <form onSubmit={handleProfileSubmit}>
              <div className="form-group">
                <label htmlFor="display-name-input" className="form-label">
                  Display Name
                </label>
                <input
                  id="display-name-input"
                  type="text"
                  className="input"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Enter your name"
                  maxLength={50}
                />
              </div>

              <div className="form-group">
                <label htmlFor="email-input" className="form-label">
                  <span>Email Address</span>
                  <span className="form-label-optional">Default for email reports</span>
                </label>
                <input
                  id="email-input"
                  type="email"
                  className="input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@college.edu"
                />
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  marginTop: '18px',
                  flexWrap: 'wrap',
                }}
              >
                <button type="submit" className="btn btn-primary">
                  Save Profile
                </button>

                {savedNotice && (
                  <span
                    className="status-pill excellent"
                    role="status"
                    aria-live="polite"
                  >
                    <CheckCircle2 size={14} aria-hidden="true" />
                    <span>Saved</span>
                  </span>
                )}
              </div>
            </form>
          </section>

          {/* Supabase Database Connection Card */}
          <section className="card" aria-labelledby="db-settings-title">
            <div className="card-header">
              <div>
                <h3 id="db-settings-title" className="card-title">
                  <Database size={18} aria-hidden="true" />
                  <span>Supabase PostgreSQL Connection</span>
                </h3>
                <p className="card-subtitle">
                  Connect your Supabase project to persist users &amp; analysis rows in PostgreSQL.
                </p>
              </div>
              <span
                className={`status-pill ${
                  getSupabaseConfig().configured ? 'excellent' : 'neutral'
                }`}
              >
                {getSupabaseConfig().configured ? 'Connected' : 'Not Set'}
              </span>
            </div>

            {dbStatus && (
              <div
                className="alert alert-success"
                role="status"
                style={{ marginBottom: '12px' }}
              >
                <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>{dbStatus.text}</span>
              </div>
            )}

            <form onSubmit={handleSaveDb}>
              <div className="form-group">
                <label htmlFor="settings-db-url" className="form-label">
                  Supabase Project URL
                </label>
                <input
                  id="settings-db-url"
                  type="url"
                  className="input"
                  placeholder="https://your-project.supabase.co"
                  value={dbUrl}
                  onChange={(e) => setDbUrl(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="settings-db-key" className="form-label">
                  Supabase Anon Public Key
                </label>
                <input
                  id="settings-db-key"
                  type="text"
                  className="input"
                  placeholder="eyJhbGciOi..."
                  value={dbKey}
                  onChange={(e) => setDbKey(e.target.value)}
                />
                <span className="form-helper">
                  Run <code>supabase/schema.sql</code> once in Supabase SQL Editor to create{' '}
                  <code>app_users</code> and <code>resume_analyses</code> tables.
                </span>
              </div>

              <button
                type="submit"
                className="btn btn-secondary btn-sm"
                style={{ marginTop: '12px' }}
              >
                Save Database Config
              </button>
            </form>
          </section>
        </div>

        {/* Right Column: Appearance, Backup & About */}
        <div className="page-stack">
          <section className="card" aria-labelledby="theme-settings-title">
            <div className="card-header">
              <div>
                <h3 id="theme-settings-title" className="card-title">
                  Appearance
                </h3>
                <p className="card-subtitle">
                  Choose light or dark mode for the dashboard.
                </p>
              </div>
            </div>

            <div className="theme-toggle-group" role="group" aria-label="Theme preference">
              <button
                type="button"
                className={`theme-option ${
                  userSettings?.theme !== 'dark' ? 'active' : ''
                }`}
                onClick={() => handleThemeChange('light')}
              >
                <Sun size={17} aria-hidden="true" />
                <span>Light Mode</span>
              </button>

              <button
                type="button"
                className={`theme-option ${
                  userSettings?.theme === 'dark' ? 'active' : ''
                }`}
                onClick={() => handleThemeChange('dark')}
              >
                <Moon size={17} aria-hidden="true" />
                <span>Dark Mode</span>
              </button>
            </div>
          </section>

          <section className="card" aria-labelledby="data-settings-title">
            <div className="card-header">
              <div>
                <h3 id="data-settings-title" className="card-title">
                  <Shield size={18} aria-hidden="true" />
                  <span>Backup &amp; History Data</span>
                </h3>
                <p className="card-subtitle">
                  Currently showing {historyCount}{' '}
                  {historyCount === 1 ? 'analysis' : 'analyses'}.
                </p>
              </div>
            </div>

            <p
              className="text-secondary"
              style={{ fontSize: '0.87rem', marginBottom: '14px' }}
            >
              Export a JSON backup anytime or import saved reports across browsers.
            </p>

            <input
              ref={importInputRef}
              type="file"
              accept=".json,application/json"
              className="sr-only"
              onChange={handleImportFile}
              aria-label="Import ResumeIQ backup JSON file"
            />

            {backupStatus && (
              <div
                className={`alert ${
                  backupStatus.type === 'error' ? 'alert-error' : 'alert-success'
                }`}
                role="status"
                style={{ marginBottom: '12px' }}
              >
                {backupStatus.type === 'error' ? (
                  <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
                ) : (
                  <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
                )}
                <span>{backupStatus.text}</span>
              </div>
            )}

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleExportBackup}
              >
                <Download size={15} aria-hidden="true" />
                <span>Export Backup (.json)</span>
              </button>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => importInputRef.current?.click()}
              >
                <Upload size={15} aria-hidden="true" />
                <span>Import Backup</span>
              </button>

              <button
                type="button"
                className="btn btn-danger btn-sm"
                disabled={historyCount === 0}
                onClick={() => setShowClearModal(true)}
              >
                <Trash2 size={15} aria-hidden="true" />
                <span>Clear History</span>
              </button>
            </div>
          </section>

          <section className="card" aria-labelledby="about-settings-title">
            <div className="card-header" style={{ marginBottom: '10px' }}>
              <h3 id="about-settings-title" className="card-title">
                <Info size={18} aria-hidden="true" />
                <span>About ResumeIQ</span>
              </h3>
            </div>
            <p className="text-secondary" style={{ fontSize: '0.86rem' }}>
              ResumeIQ is built with React.js, Vite, PDF.js, Supabase PostgreSQL,
              Remotive Jobs API, and Email reporting—deployed cleanly on Vercel.
            </p>
          </section>
        </div>
      </div>

      <ConfirmModal
        isOpen={showClearModal}
        title="Clear All Stored History?"
        message="This removes every saved analysis report from your history (and cloud DB if signed in)."
        confirmLabel="Clear History"
        isDanger
        onCancel={() => setShowClearModal(false)}
        onConfirm={() => {
          onClearAllHistory();
          setShowClearModal(false);
        }}
      />
    </div>
  );
}
