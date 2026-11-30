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
} from 'lucide-react';
import ConfirmModal from '../components/ConfirmModal.jsx';
import {
  getInitials,
  downloadBackupJson,
  importBackupIntoStorage,
} from '../utils/storage.js';

export default function Settings({
  userSettings,
  onSaveSettings,
  history,
  onImportHistory,
  onClearAllHistory,
}) {
  const [displayName, setDisplayName] = useState(
    userSettings?.displayName || 'Student User'
  );
  const [email, setEmail] = useState(
    userSettings?.email || 'student@college.edu'
  );
  const [savedNotice, setSavedNotice] = useState(false);
  const [showClearModal, setShowClearModal] = useState(false);
  const [backupStatus, setBackupStatus] = useState(null);
  const importInputRef = useRef(null);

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
            Manage your local student profile, appearance, backup, and browser-stored history.
          </p>
        </div>
      </div>

      <div className="settings-grid">
        {/* Profile Card */}
        <section className="card" aria-labelledby="profile-settings-title">
          <div className="card-header">
            <div>
              <h3 id="profile-settings-title" className="card-title">
                <User size={18} aria-hidden="true" />
                <span>Local Student Profile</span>
              </h3>
              <p className="card-subtitle">
                Personalize your sidebar avatar and display name (stored locally only).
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
                <span className="form-label-optional">Local Demo Only</span>
              </label>
              <input
                id="email-input"
                type="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@college.edu"
              />
              <span className="form-helper">
                No account authentication or server sync is used.
              </span>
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
                  <span>Saved to browser</span>
                </span>
              )}
            </div>
          </form>
        </section>

        {/* Appearance & Data Management */}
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
                  <span>Privacy, Backup &amp; Local Data</span>
                </h3>
                <p className="card-subtitle">
                  Currently storing {historyCount}{' '}
                  {historyCount === 1 ? 'analysis' : 'analyses'} in LocalStorage.
                </p>
              </div>
            </div>

            <p
              className="text-secondary"
              style={{ fontSize: '0.87rem', marginBottom: '14px' }}
            >
              ResumeIQ processes resumes directly inside your browser. Export a JSON
              backup anytime so you can restore history across browsers or before clearing cache.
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
              ResumeIQ is an AI-inspired resume analyzer built with React.js, Vite,
              PDF.js, and deterministic rule-based skill matching. It helps students
              benchmark resume keyword coverage transparently and locally.
            </p>
          </section>
        </div>
      </div>

      <ConfirmModal
        isOpen={showClearModal}
        title="Clear All Stored History?"
        message="This removes every saved analysis report from browser LocalStorage. Your profile settings will stay intact."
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
