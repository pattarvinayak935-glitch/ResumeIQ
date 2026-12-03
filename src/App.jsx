import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar.jsx';
import Header from './components/Header.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Analyzer from './pages/Analyzer.jsx';
import Results from './pages/Results.jsx';
import History from './pages/History.jsx';
import Tips from './pages/Tips.jsx';
import Settings from './pages/Settings.jsx';
import AuthPage from './pages/AuthPage.jsx';
import {
  loadAnalysisHistory,
  saveAnalysisRecord,
  deleteAnalysisRecord,
  clearAllAnalysisHistory,
  loadUserSettings,
  saveUserSettings,
} from './utils/storage.js';
import {
  loadSavedSessionUser,
  persistSessionUser,
  fetchUserAnalysesFromDb,
  saveAnalysisToDb,
  deleteAnalysisFromDb,
  clearUserAnalysesInDb,
} from './utils/supabaseClient.js';

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => loadSavedSessionUser());
  const [guestMode, setGuestMode] = useState(false);
  const [showAuthScreen, setShowAuthScreen] = useState(
    () => !loadSavedSessionUser()
  );

  const [activePage, setActivePage] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [history, setHistory] = useState(() => loadAnalysisHistory());
  const [currentAnalysis, setCurrentAnalysis] = useState(null);
  const [userSettings, setUserSettings] = useState(() => loadUserSettings());

  // Sync light/dark theme attribute on root element
  useEffect(() => {
    document.documentElement.setAttribute(
      'data-theme',
      userSettings.theme === 'dark' ? 'dark' : 'light'
    );
  }, [userSettings.theme]);

  // Load saved rows from Supabase whenever a cloud-DB user logs in
  useEffect(() => {
    let cancelled = false;
    async function syncFromDatabase() {
      if (!currentUser || currentUser.mode !== 'supabase') return;
      try {
        const dbRows = await fetchUserAnalysesFromDb(currentUser.id);
        if (!cancelled) {
          setHistory(dbRows);
        }
      } catch {
        // Keep local history if network/DB is temporarily unreachable
      }
    }
    syncFromDatabase();
    return () => {
      cancelled = true;
    };
  }, [currentUser]);

  const handleNavigate = (pageId) => {
    setActivePage(pageId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAuthSuccess = (user) => {
    setCurrentUser(user);
    setGuestMode(false);
    setShowAuthScreen(false);
    setUserSettings((prev) =>
      saveUserSettings({
        ...prev,
        displayName: user.fullName || user.username,
        email: user.email || prev.email,
      })
    );
    setActivePage('dashboard');
  };

  const handleContinueAsGuest = () => {
    setGuestMode(true);
    setShowAuthScreen(false);
    setActivePage('dashboard');
  };

  const handleLogout = () => {
    persistSessionUser(null);
    setCurrentUser(null);
    setGuestMode(false);
    setCurrentAnalysis(null);
    setHistory(loadAnalysisHistory());
    setShowAuthScreen(true);
  };

  const handleAnalysisComplete = async (result) => {
    const updatedHistory = saveAnalysisRecord(result);
    setHistory(updatedHistory);
    setCurrentAnalysis(result);
    handleNavigate('results');

    if (currentUser && currentUser.mode === 'supabase') {
      try {
        await saveAnalysisToDb(result, currentUser);
        const dbRows = await fetchUserAnalysesFromDb(currentUser.id);
        setHistory(dbRows);
      } catch {
        // Already saved in LocalStorage fallback
      }
    }
  };

  const handleViewReport = (record) => {
    setCurrentAnalysis(record);
    handleNavigate('results');
  };

  const handleDeleteHistoryItem = async (id) => {
    const updated = deleteAnalysisRecord(id);
    setHistory(updated);
    if (currentAnalysis && currentAnalysis.id === id) {
      setCurrentAnalysis(null);
    }
    if (currentUser && currentUser.mode === 'supabase') {
      try {
        await deleteAnalysisFromDb(id, currentUser);
      } catch {
        // Ignore network error
      }
    }
  };

  const handleClearAllHistory = async () => {
    const updated = clearAllAnalysisHistory();
    setHistory(updated);
    setCurrentAnalysis(null);
    if (currentUser && currentUser.mode === 'supabase') {
      try {
        await clearUserAnalysesInDb(currentUser);
      } catch {
        // Ignore network error
      }
    }
  };

  const handleSaveSettings = (nextSettings) => {
    const saved = saveUserSettings(nextSettings);
    setUserSettings(saved);
  };

  const handleImportHistory = (mergedHistory, importedSettings) => {
    setHistory(mergedHistory);
    if (importedSettings) {
      setUserSettings(importedSettings);
    }
  };

  if (showAuthScreen && !guestMode) {
    return (
      <AuthPage
        onAuthSuccess={handleAuthSuccess}
        onContinueAsGuest={handleContinueAsGuest}
      />
    );
  }

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        historyCount={history.length}
        userSettings={userSettings}
        currentUser={currentUser}
        onLogout={handleLogout}
        onOpenAuth={() => setShowAuthScreen(true)}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="main-wrapper">
        <Header
          activePage={activePage}
          onNavigate={handleNavigate}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          userSettings={userSettings}
          currentUser={currentUser}
          recentAnalyses={history}
        />

        <main className="page-content">
          {activePage === 'dashboard' && (
            <Dashboard
              history={history}
              userSettings={userSettings}
              onNavigate={handleNavigate}
              onViewReport={handleViewReport}
            />
          )}

          {activePage === 'analyzer' && (
            <Analyzer onAnalysisComplete={handleAnalysisComplete} />
          )}

          {activePage === 'results' && (
            <Results
              analysis={currentAnalysis}
              userSettings={userSettings}
              currentUser={currentUser}
              onNavigate={handleNavigate}
            />
          )}

          {activePage === 'history' && (
            <History
              history={history}
              onViewReport={handleViewReport}
              onDeleteItem={handleDeleteHistoryItem}
              onClearAll={handleClearAllHistory}
              onNavigate={handleNavigate}
            />
          )}

          {activePage === 'tips' && <Tips onNavigate={handleNavigate} />}

          {activePage === 'settings' && (
            <Settings
              userSettings={userSettings}
              currentUser={currentUser}
              onSaveSettings={handleSaveSettings}
              onOpenAuth={() => setShowAuthScreen(true)}
              onLogout={handleLogout}
              history={history}
              onImportHistory={handleImportHistory}
              onClearAllHistory={handleClearAllHistory}
            />
          )}
        </main>
      </div>
    </div>
  );
}
