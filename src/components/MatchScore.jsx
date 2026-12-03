import React from 'react';
import { Building2, Calendar, FileText } from 'lucide-react';
import { formatReportDate } from '../utils/reportGenerator.js';

export default function MatchScore({ analysis }) {
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const clampedScore = Math.max(0, Math.min(100, analysis.matchScore || 0));
  const strokeDashoffset =
    circumference - (clampedScore / 100) * circumference;

  return (
    <div className="card">
      <div className="match-score-widget">
        <div
          className="score-ring-wrapper"
          role="img"
          aria-label={`Match score ${clampedScore} percent, ${analysis.matchLabel}`}
        >
          <svg viewBox="0 0 140 140" className="score-ring-svg">
            <circle cx="70" cy="70" r={radius} className="score-ring-bg" />
            <circle
              cx="70"
              cy="70"
              r={radius}
              className={`score-ring-progress ${analysis.matchTier || 'neutral'}`}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
            />
          </svg>
          <div className="score-ring-center">
            <span className="score-number">{clampedScore}%</span>
            <span className="score-caption">Match</span>
          </div>
        </div>

        <div style={{ flex: 1, minWidth: '220px' }}>
          <div style={{ marginBottom: '10px' }}>
            <span className={`status-pill ${analysis.matchTier || 'neutral'}`}>
              {analysis.matchLabel}
            </span>
          </div>

          <h2 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '6px' }}>
            {analysis.jobTitle}
          </h2>

          <p
            className="text-secondary"
            style={{ fontSize: '0.9rem', marginBottom: '14px' }}
          >
            {analysis.matchSummary}
          </p>

          <div className="analysis-row-meta">
            {analysis.company && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <Building2 size={14} aria-hidden="true" />
                {analysis.company}
              </span>
            )}
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              <Calendar size={14} aria-hidden="true" />
              {formatReportDate(analysis.analyzedAt)}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              <FileText size={14} aria-hidden="true" />
              {analysis.fileName}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
