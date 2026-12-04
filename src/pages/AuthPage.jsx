import React, { useState } from 'react';
import {
  Sparkles,
  LogIn,
  UserPlus,
  Database,
  AlertCircle,
  Loader2,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import {
  registerUser,
  loginUser,
  getSupabaseConfig,
  saveSupabaseConfigOverride,
} from '../utils/supabaseClient.js';

export default function AuthPage({
  initialTab = 'login',
  onAuthSuccess,
  onContinueAsGuest,
  notice = null,
}) {
  const [tab, setTab] = useState(initialTab); // 'login' | 'signup'
  const [username, setUsername] = useState(''); // sign-up handle
  const [identifier, setIdentifier] = useState(''); // login: email (cloud) or username (local)
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Optional in-app Supabase setup toggle for live demos
  const initialDb = getSupabaseConfig();
  const [showDbSetup, setShowDbSetup] = useState(false);
  const [dbUrl, setDbUrl] = useState(initialDb.url);
  const [dbKey, setDbKey] = useState(initialDb.anonKey);
  const [dbConfigured, setDbConfigured] = useState(initialDb.configured);

  const handleSaveDbConfig = (e) => {
    e.preventDefault();
    saveSupabaseConfigOverride(dbUrl, dbKey);
    const updated = getSupabaseConfig();
    setDbConfigured(updated.configured);
    setSuccessMessage(
      updated.configured
        ? 'Supabase connected! Accounts use Supabase Auth (log in with email) and analyses save to PostgreSQL.'
        : 'Cleared custom Supabase config.'
    );
    setErrorMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (tab === 'signup' && password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      if (tab === 'signup') {
        const result = await registerUser({ username, password, fullName, email });
        if (result && result.needsConfirmation) {
          // Supabase project requires email confirmation before first login
          setTab('login');
          setIdentifier(result.email);
          setPassword('');
          setConfirmPassword('');
          setSuccessMessage(
            `Account created. We sent a confirmation link to ${result.email}. Confirm it, then log in.`
          );
          return;
        }
        onAuthSuccess(result);
      } else {
        const user = await loginUser({ identifier, password });
        onAuthSuccess(user);
      }
    } catch (err) {
      setErrorMessage(err?.message || 'Authentication failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-header">
          <span className="brand-mark" aria-hidden="true">
            <Sparkles size={20} />
          </span>
          <h1 style={{ fontSize: '1.35rem', fontWeight: 700 }}>
            Welcome to ResumeIQ
          </h1>
          <p className="text-secondary" style={{ fontSize: '0.88rem' }}>
            Sign in or create an account to store your resume analyses in the database.
          </p>

          <span
            className={`status-pill ${dbConfigured ? 'excellent' : 'neutral'}`}
            style={{ marginTop: '4px' }}
          >
            <Database size={13} aria-hidden="true" />
            <span>
              {dbConfigured
                ? 'Supabase PostgreSQL Connected'
                : 'Local Browser Mode (DB Optional)'}
            </span>
          </span>
        </div>

        <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'login'}
            className={`auth-tab-btn ${tab === 'login' ? 'active' : ''}`}
            onClick={() => {
              setTab('login');
              setErrorMessage('');
              setSuccessMessage('');
            }}
          >
            Login
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'signup'}
            className={`auth-tab-btn ${tab === 'signup' ? 'active' : ''}`}
            onClick={() => {
              setTab('signup');
              setErrorMessage('');
              setSuccessMessage('');
            }}
          >
            Create Account
          </button>
        </div>

        {notice && !errorMessage && !successMessage && (
          <div
            className="alert alert-warning"
            role="alert"
            style={{ marginBottom: '14px' }}
          >
            <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{notice.message}</span>
          </div>
        )}

        {errorMessage && (
          <div
            className="alert alert-error"
            role="alert"
            style={{ marginBottom: '14px' }}
          >
            <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div
            className="alert alert-success"
            role="status"
            style={{ marginBottom: '14px' }}
          >
            <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {tab === 'login' ? (
            <div className="form-group">
              <label htmlFor="auth-identifier" className="form-label">
                {dbConfigured ? 'Email Address' : 'Username'}
              </label>
              <input
                id="auth-identifier"
                type={dbConfigured ? 'email' : 'text'}
                className="input"
                placeholder={dbConfigured ? 'student@college.edu' : 'e.g., vinayak_cs'}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
                autoComplete={dbConfigured ? 'email' : 'username'}
              />
            </div>
          ) : (
            <div className="form-group">
              <label htmlFor="auth-username" className="form-label">
                Username
              </label>
              <input
                id="auth-username"
                type="text"
                className="input"
                placeholder="e.g., vinayak_cs"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoComplete="username"
              />
            </div>
          )}

          {tab === 'signup' && (
            <>
              <div className="form-group">
                <label htmlFor="auth-fullname" className="form-label">
                  Full Name
                </label>
                <input
                  id="auth-fullname"
                  type="text"
                  className="input"
                  placeholder="e.g., Vinayak Pattar"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="auth-email" className="form-label">
                  <span>Email Address</span>
                  <span className="form-label-optional">
                    {dbConfigured ? 'Required: used to log in' : 'For emailing reports'}
                  </span>
                </label>
                <input
                  id="auth-email"
                  type="email"
                  className="input"
                  placeholder="student@college.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required={dbConfigured}
                  autoComplete="email"
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label htmlFor="auth-password" className="form-label">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              className="input"
              placeholder={`Enter password (min ${dbConfigured ? 8 : 4} chars)`}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete={
                tab === 'signup' ? 'new-password' : 'current-password'
              }
            />
          </div>

          {tab === 'signup' && (
            <div className="form-group">
              <label htmlFor="auth-confirm-password" className="form-label">
                Confirm Password
              </label>
              <input
                id="auth-confirm-password"
                type="password"
                className="input"
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                autoComplete="new-password"
              />
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '14px' }}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 size={17} className="spin" aria-hidden="true" />
                <span>
                  {tab === 'signup' ? 'Creating Account...' : 'Signing In...'}
                </span>
              </>
            ) : tab === 'signup' ? (
              <>
                <UserPlus size={17} aria-hidden="true" />
                <span>Create Account &amp; Save to DB</span>
              </>
            ) : (
              <>
                <LogIn size={17} aria-hidden="true" />
                <span>Login</span>
              </>
            )}
          </button>
        </form>

        <div className="auth-divider">or</div>

        <button
          type="button"
          className="btn btn-secondary"
          style={{ width: '100%' }}
          onClick={onContinueAsGuest}
        >
          <span>Continue as Guest (Local Demo)</span>
          <ArrowRight size={15} aria-hidden="true" />
        </button>

        <div style={{ marginTop: '14px', textAlign: 'center' }}>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setShowDbSetup((prev) => !prev)}
          >
            <Database size={14} aria-hidden="true" />
            <span>
              {showDbSetup ? 'Hide Supabase DB Setup' : 'Configure Supabase DB Keys'}
            </span>
          </button>
        </div>

        {showDbSetup && (
          <form
            onSubmit={handleSaveDbConfig}
            style={{
              marginTop: '12px',
              padding: '14px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--bg-subtle)',
              border: '1px solid var(--border-color)',
            }}
          >
            <div className="form-group">
              <label htmlFor="db-url-input" className="form-label">
                Supabase Project URL
              </label>
              <input
                id="db-url-input"
                type="url"
                className="input"
                placeholder="https://xyzcompany.supabase.co"
                value={dbUrl}
                onChange={(e) => setDbUrl(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="db-key-input" className="form-label">
                Supabase Anon Public Key
              </label>
              <input
                id="db-key-input"
                type="text"
                className="input"
                placeholder="eyJhbGciOi..."
                value={dbKey}
                onChange={(e) => setDbKey(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-secondary btn-sm">
              Save DB Connection
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
