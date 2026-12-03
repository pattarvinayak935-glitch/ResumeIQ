import React, { useState, useMemo } from 'react';
import { Search, Trash2, History as HistoryIcon } from 'lucide-react';
import AnalysisCard from '../components/AnalysisCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';

export default function History({
  history,
  onViewReport,
  onDeleteItem,
  onClearAll,
  onNavigate,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [scoreFilter, setScoreFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('newest');

  const [itemToDelete, setItemToDelete] = useState(null);
  const [showClearModal, setShowClearModal] = useState(false);

  const filteredHistory = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = history.filter((item) => {
      const matchesSearch =
        !query ||
        item.jobTitle.toLowerCase().includes(query) ||
        (item.company && item.company.toLowerCase().includes(query));

      const score = item.matchScore || 0;
      let matchesFilter = true;
      if (scoreFilter === 'excellent') matchesFilter = score >= 80;
      else if (scoreFilter === 'strong') matchesFilter = score >= 60 && score < 80;
      else if (scoreFilter === 'moderate') matchesFilter = score >= 40 && score < 60;
      else if (scoreFilter === 'low') matchesFilter = score < 40;

      return matchesSearch && matchesFilter;
    });

    return [...filtered].sort((a, b) => {
      if (sortOrder === 'oldest') {
        return new Date(a.analyzedAt) - new Date(b.analyzedAt);
      }
      if (sortOrder === 'highest') {
        return (b.matchScore || 0) - (a.matchScore || 0);
      }
      if (sortOrder === 'lowest') {
        return (a.matchScore || 0) - (b.matchScore || 0);
      }
      return new Date(b.analyzedAt) - new Date(a.analyzedAt);
    });
  }, [history, searchQuery, scoreFilter, sortOrder]);

  return (
    <div className="page-stack">
      <div className="page-intro">
        <div>
          <h2 className="page-heading">Analysis History</h2>
          <p className="page-subheading">
            Review, search, and manage your past resume match reports stored in LocalStorage.
          </p>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => setShowClearModal(true)}
          >
            <Trash2 size={15} aria-hidden="true" />
            <span>Clear All History</span>
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={HistoryIcon}
            title="Your analysis history is empty"
            description="Completed resume analyses are automatically saved here in your browser so you can track improvements over time."
            actionLabel="Analyze a Resume"
            onAction={() => onNavigate('analyzer')}
          />
        </div>
      ) : (
        <>
          <div className="card">
            <div className="history-toolbar">
              <div className="history-filters">
                <div className="search-input-wrap">
                  <Search
                    size={16}
                    className="search-input-icon"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    className="input search-input"
                    placeholder="Search job title or company..."
                    aria-label="Search history by job title or company"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                <select
                  className="select history-select"
                  aria-label="Filter by match score"
                  value={scoreFilter}
                  onChange={(e) => setScoreFilter(e.target.value)}
                >
                  <option value="all">All Match Scores</option>
                  <option value="excellent">Excellent (80%+)</option>
                  <option value="strong">Strong (60% – 79%)</option>
                  <option value="moderate">Moderate (40% – 59%)</option>
                  <option value="low">Low (Under 40%)</option>
                </select>

                <select
                  className="select history-select"
                  aria-label="Sort analyses"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="highest">Highest Score</option>
                  <option value="lowest">Lowest Score</option>
                </select>
              </div>

              <span className="text-muted" style={{ fontSize: '0.84rem' }}>
                Showing {filteredHistory.length} of {history.length}
              </span>
            </div>
          </div>

          {filteredHistory.length === 0 ? (
            <div className="card">
              <EmptyState
                icon={Search}
                title="No matching analyses found"
                description="Try clearing your search term or changing the score filter."
                actionLabel="Reset Filters"
                onAction={() => {
                  setSearchQuery('');
                  setScoreFilter('all');
                }}
              />
            </div>
          ) : (
            <div className="recent-list">
              {filteredHistory.map((item) => (
                <AnalysisCard
                  key={item.id}
                  analysis={item}
                  onView={onViewReport}
                  onDelete={(target) => setItemToDelete(target)}
                />
              ))}
            </div>
          )}
        </>
      )}

      <ConfirmModal
        isOpen={Boolean(itemToDelete)}
        title="Delete Analysis Report?"
        message={`Remove the saved analysis for "${itemToDelete?.jobTitle || ''}"? This action cannot be undone.`}
        confirmLabel="Delete"
        isDanger
        onCancel={() => setItemToDelete(null)}
        onConfirm={() => {
          onDeleteItem(itemToDelete.id);
          setItemToDelete(null);
        }}
      />

      <ConfirmModal
        isOpen={showClearModal}
        title="Clear All Analysis History?"
        message="This will permanently remove all saved reports from your browser LocalStorage."
        confirmLabel="Clear All"
        isDanger
        onCancel={() => setShowClearModal(false)}
        onConfirm={() => {
          onClearAll();
          setShowClearModal(false);
        }}
      />
    </div>
  );
}
