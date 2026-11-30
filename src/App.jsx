import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar.jsx';
import Header from './components/Header.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Analyzer from './pages/Analyzer.jsx';
import Results from './pages/Results.jsx';
import History from './pages/History.jsx';
import Tips from './pages/Tips.jsx';
import Settings from './pages/Settings.jsx';
import {
  loadAnalysisHistory,
  saveAnalysisRecord,
  deleteAnalysisRecord,
  clearAllAnalysisHistory,
  loadUserSettings,
  saveUserSettings,
} from './utils/storage.js';

export default function App() {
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

  // Scroll to top when changing pages
  const handleNavigate = (pageId) => {
    setActivePage(pageId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAnalysisComplete = (result) => {
    const updatedHistory = saveAnalysisRecord(result);
    setHistory(updatedHistory);
    setCurrentAnalysis(result);
    handleNavigate('results');
  };

  const handleViewReport = (record) => {
    setCurrentAnalysis(record);
    handleNavigate('results');
  };

  const handleDeleteHistoryItem = (id) => {
    const updated = deleteAnalysisRecord(id);
    setHistory(updated);
    if (currentAnalysis && currentAnalysis.id === id) {
      setCurrentAnalysis(null);
    }
  };

  const handleClearAllHistory = () => {
    const updated = clearAllAnalysisHistory();
    setHistory(updated);
    setCurrentAnalysis(null);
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

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        historyCount={history.length}
        userSettings={userSettings}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="main-wrapper">
        <Header
          activePage={activePage}
          onNavigate={handleNavigate}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          userSettings={userSettings}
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
            <Results analysis={currentAnalysis} onNavigate={handleNavigate} />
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
              onSaveSettings={handleSaveSettings}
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
