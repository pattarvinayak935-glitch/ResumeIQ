import React from 'react';
import {
  Sparkles,
  FileCheck2,
  TrendingUp,
  Award,
  CalendarClock,
  ArrowRight,
  Target,
  BarChart3,
  CheckSquare,
  FileSearch,
} from 'lucide-react';
import StatCard from '../components/StatCard.jsx';
import AnalysisCard from '../components/AnalysisCard.jsx';
import EmptyState from '../components/EmptyState.jsx';

function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function Dashboard({
  history,
  userSettings,
  onNavigate,
  onViewReport,
}) {
  // Derive real statistics from saved LocalStorage history
  const totalAnalyses = history.length;

  const averageScore =
    totalAnalyses > 0
      ? Math.round(
          history.reduce((sum, item) => sum + (item.matchScore || 0), 0) /
            totalAnalyses
        )
      : 0;

  const bestScore =
    totalAnalyses > 0
      ? Math.max(...history.map((item) => item.matchScore || 0))
      : 0;

  const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const analysesThisWeek = history.filter((item) => {
    const time = new Date(item.analyzedAt).getTime();
    return !Number.isNaN(time) && time >= oneWeekAgo;
  }).length;

  const recentAnalyses = history.slice(0, 4);
  const firstName = (userSettings?.displayName || '').trim().split(/\s+/)[0];

  return (
    <div className="page-stack">
      {/* Greeting */}
      <div className="page-intro">
        <div>
          <h2 className="page-heading">
            {getTimeGreeting()}
            {firstName && firstName !== 'Student' ? `, ${firstName}` : ''}, welcome to ResumeIQ
          </h2>
          <p className="page-subheading">
            Make your next application stronger. Analyze your resume against your target role.
          </p>
        </div>
      </div>

      {/* Quick Action Card */}
      <section className="hero-action-card" aria-label="Quick action">
        <div className="hero-action-text">
          <span className="hero-eyebrow">
            <Sparkles size={13} aria-hidden="true" />
            <span>Local Rule-Based Skill Matcher</span>
          </span>
          <h3 className="hero-action-title">Analyze a Resume</h3>
          <p className="hero-action-desc">
            Upload your PDF or TXT resume, paste a target job description, and get an
            instant breakdown of matched skills, missing keywords, and tailored improvements.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-hero"
          onClick={() => onNavigate('analyzer')}
        >
          <span>Start Analysis</span>
          <ArrowRight size={17} aria-hidden="true" />
        </button>
      </section>

      {/* Statistics Cards */}
      <section className="stats-grid" aria-label="Analysis statistics">
        <StatCard
          label="Total Analyses"
          value={totalAnalyses}
          hint={totalAnalyses === 0 ? 'No analyses yet' : 'Saved in browser history'}
          icon={FileCheck2}
        />
        <StatCard
          label="Average Match Score"
          value={`${averageScore}%`}
          hint={totalAnalyses === 0 ? 'Run an analysis to calculate' : 'Across all reports'}
          icon={TrendingUp}
        />
        <StatCard
          label="Best Match Score"
          value={`${bestScore}%`}
          hint={totalAnalyses === 0 ? 'Your highest match appears here' : 'Personal best'}
          icon={Award}
        />
        <StatCard
          label="Analyses This Week"
          value={analysesThisWeek}
          hint="In the last 7 days"
          icon={CalendarClock}
        />
      </section>

      {/* Recent Analyses + Quick Tips */}
      <div className="dashboard-grid">
        <section className="card" aria-labelledby="recent-analyses-heading">
          <div className="card-header">
            <div>
              <h3 id="recent-analyses-heading" className="card-title">
                Recent Analyses
              </h3>
              <p className="card-subtitle">
                Your latest resume-to-job comparisons saved locally.
              </p>
            </div>
            {history.length > 0 && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => onNavigate('history')}
              >
                View All
              </button>
            )}
          </div>

          {recentAnalyses.length === 0 ? (
            <EmptyState
              icon={FileSearch}
              title="No resume analyses yet"
              description="Upload your first resume and compare it with a job description to see your match score and skill gaps."
              actionLabel="Start First Analysis"
              onAction={() => onNavigate('analyzer')}
            />
          ) : (
            <div className="recent-list">
              {recentAnalyses.map((item) => (
                <AnalysisCard
                  key={item.id}
                  analysis={item}
                  onView={onViewReport}
                />
              ))}
            </div>
          )}
        </section>

        <section className="card" aria-labelledby="quick-tips-heading">
          <div className="card-header">
            <div>
              <h3 id="quick-tips-heading" className="card-title">
                Resume Improvement Tips
              </h3>
              <p className="card-subtitle">
                High-impact habits before you submit.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onNavigate('tips')}
            >
              All Tips
            </button>
          </div>

          <div className="tips-mini-list">
            <div className="tip-mini-item">
              <Target size={18} className="tip-mini-icon" aria-hidden="true" />
              <div>
                <div className="tip-mini-title">Tailor your resume to the role</div>
                <p className="tip-mini-desc">
                  Mirror the exact technology names from the job post when you genuinely have those skills.
                </p>
              </div>
            </div>

            <div className="tip-mini-item">
              <BarChart3 size={18} className="tip-mini-icon" aria-hidden="true" />
              <div>
                <div className="tip-mini-title">Use measurable achievements</div>
                <p className="tip-mini-desc">
                  Show scale and impact using numbers, percentages, response times, or user counts.
                </p>
              </div>
            </div>

            <div className="tip-mini-item">
              <CheckSquare size={18} className="tip-mini-icon" aria-hidden="true" />
              <div>
                <div className="tip-mini-title">Include relevant skills clearly</div>
                <p className="tip-mini-desc">
                  Add a clean Technical Skills section so both recruiters and ATS parsers scan your stack quickly.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
