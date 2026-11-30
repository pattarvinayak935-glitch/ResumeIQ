import React from 'react';
import {
  ArrowLeft,
  Download,
  Printer,
  RotateCcw,
  History,
  CheckCircle2,
  Info,
  FileSearch,
} from 'lucide-react';
import MatchScore from '../components/MatchScore.jsx';
import SkillBadge from '../components/SkillBadge.jsx';
import RecommendationList from '../components/RecommendationList.jsx';
import EmptyState from '../components/EmptyState.jsx';
import {
  downloadTextReport,
  printAnalysisReport,
} from '../utils/reportGenerator.js';

export default function Results({ analysis, onNavigate }) {
  if (!analysis) {
    return (
      <div className="card">
        <EmptyState
          icon={FileSearch}
          title="No analysis report selected"
          description="Run a new resume analysis or select a saved report from your Analysis History."
          actionLabel="Go to Analyzer"
          onAction={() => onNavigate('analyzer')}
        />
      </div>
    );
  }

  const requiredCount = analysis.requiredSkillCount || 0;
  const matchedCount = analysis.matchedSkills.length;
  const missingCount = analysis.missingSkills.length;
  const additionalCount = analysis.additionalSkills.length;
  const preferredMatched = analysis.preferredMatchedSkills || [];
  const preferredMissing = analysis.preferredMissingSkills || [];
  const hasPreferredSkills =
    preferredMatched.length > 0 || preferredMissing.length > 0;

  const matchedPct =
    requiredCount > 0 ? Math.round((matchedCount / requiredCount) * 100) : 0;
  const missingPct =
    requiredCount > 0 ? Math.round((missingCount / requiredCount) * 100) : 0;

  return (
    <div className="page-stack">
      {/* Action Bar */}
      <div className="results-header-bar no-print">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => onNavigate('dashboard')}
        >
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back to Dashboard</span>
        </button>

        <div className="results-actions-group">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onNavigate('history')}
          >
            <History size={15} aria-hidden="true" />
            <span>View History</span>
          </button>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onNavigate('analyzer')}
          >
            <RotateCcw size={15} aria-hidden="true" />
            <span>Analyze Another</span>
          </button>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => downloadTextReport(analysis)}
          >
            <Download size={15} aria-hidden="true" />
            <span>Download (.txt)</span>
          </button>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={printAnalysisReport}
          >
            <Printer size={15} aria-hidden="true" />
            <span>Print / Save PDF</span>
          </button>
        </div>
      </div>

      {/* Match Score + Skill Coverage Visualization */}
      <div className="results-top-grid">
        <MatchScore analysis={analysis} />

        <section className="card" aria-labelledby="coverage-heading">
          <div className="card-header" style={{ marginBottom: '10px' }}>
            <div>
              <h3 id="coverage-heading" className="card-title">
                Skill Coverage Breakdown
              </h3>
              <p className="card-subtitle">
                How your resume compares against detected job requirements.
              </p>
            </div>
          </div>

          <div className="coverage-bars">
            <div>
              <div className="coverage-row-header">
                <span>Required Skills Detected</span>
                <span>{requiredCount}</span>
              </div>
              <div className="coverage-track">
                <div
                  className="coverage-fill required"
                  style={{ width: requiredCount > 0 ? '100%' : '0%' }}
                />
              </div>
            </div>

            <div>
              <div className="coverage-row-header">
                <span>Matched Skills</span>
                <span>
                  {matchedCount} / {requiredCount} ({matchedPct}%)
                </span>
              </div>
              <div className="coverage-track">
                <div
                  className="coverage-fill matched"
                  style={{ width: `${matchedPct}%` }}
                />
              </div>
            </div>

            <div>
              <div className="coverage-row-header">
                <span>Missing Required Skills</span>
                <span>
                  {missingCount} / {requiredCount} ({missingPct}%)
                </span>
              </div>
              <div className="coverage-track">
                <div
                  className="coverage-fill missing"
                  style={{ width: `${missingPct}%` }}
                />
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Skills Breakdown Groups */}
      <section className="skills-breakdown-grid" aria-label="Skill groups">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">
                Matched Skills ({matchedCount})
              </h3>
              <p className="card-subtitle">
                Skills found in both your resume and the job description.
              </p>
            </div>
          </div>
          {matchedCount === 0 ? (
            <p className="text-muted" style={{ fontSize: '0.86rem' }}>
              No overlapping skills detected yet.
            </p>
          ) : (
            <div className="skill-badge-list">
              {analysis.matchedSkills.map((skill) => (
                <SkillBadge
                  key={skill.name}
                  name={skill.name}
                  category={skill.category}
                  variant="matched"
                />
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">
                Missing Required ({missingCount})
              </h3>
              <p className="card-subtitle">
                Job requirements not detected in your uploaded resume.
              </p>
            </div>
          </div>
          {missingCount === 0 ? (
            <p className="text-muted" style={{ fontSize: '0.86rem' }}>
              {requiredCount > 0
                ? 'Great job — all detected job requirements appear in your resume.'
                : 'No required skills were detected in the job description.'}
            </p>
          ) : (
            <div className="skill-badge-list">
              {analysis.missingSkills.map((skill) => (
                <SkillBadge
                  key={skill.name}
                  name={skill.name}
                  category={skill.category}
                  variant="missing"
                />
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">
                Additional Skills ({additionalCount})
              </h3>
              <p className="card-subtitle">
                Extra strengths on your resume not listed in this job post.
              </p>
            </div>
          </div>
          {additionalCount === 0 ? (
            <p className="text-muted" style={{ fontSize: '0.86rem' }}>
              No extra dictionary skills detected beyond the job description.
            </p>
          ) : (
            <div className="skill-badge-list">
              {analysis.additionalSkills.map((skill) => (
                <SkillBadge
                  key={skill.name}
                  name={skill.name}
                  category={skill.category}
                  variant="additional"
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Preferred / Nice-to-Have Bonus Skills (when detected in JD) */}
      {hasPreferredSkills && (
        <section className="card" aria-labelledby="preferred-skills-heading">
          <div className="card-header">
            <div>
              <h3 id="preferred-skills-heading" className="card-title">
                Preferred / Nice-to-Have Bonus Skills (
                {preferredMatched.length} /{' '}
                {preferredMatched.length + preferredMissing.length} Matched)
              </h3>
              <p className="card-subtitle">
                Detected under optional/preferred sections—tracked separately so they do not penalize your core match score.
              </p>
            </div>
          </div>

          <div className="skill-badge-list">
            {preferredMatched.map((skill) => (
              <SkillBadge
                key={`pref-m-${skill.name}`}
                name={skill.name}
                category={`${skill.category} • Bonus Matched`}
                variant="matched"
              />
            ))}
            {preferredMissing.map((skill) => (
              <SkillBadge
                key={`pref-x-${skill.name}`}
                name={skill.name}
                category={`${skill.category} • Optional`}
                variant="additional"
              />
            ))}
          </div>
        </section>
      )}

      {/* Strengths & Improvement Recommendations */}
      <div className="results-bottom-grid">
        <section className="card" aria-labelledby="strengths-heading">
          <div className="card-header">
            <div>
              <h3 id="strengths-heading" className="card-title">
                Detected Resume Strengths
              </h3>
              <p className="card-subtitle">
                Signals observed directly in your resume text ({analysis.wordCount || 0} words).
              </p>
            </div>
          </div>

          {analysis.strengths && analysis.strengths.length > 0 ? (
            <ul className="strengths-list">
              {analysis.strengths.map((item, idx) => (
                <li key={idx} className="strength-item">
                  <CheckCircle2
                    size={16}
                    className="strength-icon"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted" style={{ fontSize: '0.86rem' }}>
              No strong structural signals (projects, education, or metrics) were detected yet.
            </p>
          )}
        </section>

        <section className="card" aria-labelledby="recommendations-heading">
          <div className="card-header">
            <div>
              <h3 id="recommendations-heading" className="card-title">
                Improvement Recommendations
              </h3>
              <p className="card-subtitle">
                Rule-based next steps prioritized by impact.
              </p>
            </div>
          </div>

          <RecommendationList recommendations={analysis.recommendations} />
        </section>
      </div>

      {/* Transparent Disclaimer */}
      <div className="alert alert-info" role="note">
        <Info size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
        <span>{analysis.disclaimer}</span>
      </div>
    </div>
  );
}
