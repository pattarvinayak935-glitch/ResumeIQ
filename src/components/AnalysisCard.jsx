import React from 'react';
import { Calendar, Building2, FileText, Trash2, ArrowRight } from 'lucide-react';
import { formatReportDate } from '../utils/reportGenerator.js';

export default function AnalysisCard({ analysis, onView, onDelete }) {
  return (
    <div className="analysis-row-card">
      <div className="analysis-row-main">
        <div className="analysis-row-title">{analysis.jobTitle}</div>
        <div className="analysis-row-meta">
          {analysis.company && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <Building2 size={13} aria-hidden="true" />
              {analysis.company}
            </span>
          )}
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <Calendar size={13} aria-hidden="true" />
            {formatReportDate(analysis.analyzedAt)}
          </span>
          {analysis.fileName && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <FileText size={13} aria-hidden="true" />
              {analysis.fileName}
            </span>
          )}
        </div>
      </div>

      <div className="analysis-row-actions">
        <span className={`status-pill ${analysis.matchTier || 'neutral'}`}>
          {analysis.matchScore}% • {analysis.matchLabel}
        </span>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => onView(analysis)}
        >
          <span>View Report</span>
          <ArrowRight size={14} aria-hidden="true" />
        </button>

        {onDelete && (
          <button
            type="button"
            className="icon-btn"
            onClick={() => onDelete(analysis)}
            aria-label={`Delete analysis for ${analysis.jobTitle}`}
            title="Delete analysis"
          >
            <Trash2 size={15} />
          </button>
        )}
      </div>
    </div>
  );
}
