import React, { useState } from 'react';
import {
  Briefcase,
  Sparkles,
  Eraser,
  Tag,
  Globe,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { SAMPLE_JOB_DESCRIPTION } from '../utils/skillDictionary.js';
import { parseCustomSkills } from '../utils/analyzeResume.js';
import { fetchLiveJobs } from '../utils/jobsApi.js';

export default function JobDescriptionForm({
  jobTitle,
  company,
  jobDescription,
  customSkillsInput,
  onChangeJobTitle,
  onChangeCompany,
  onChangeJobDescription,
  onChangeCustomSkills,
  onClear,
}) {
  const [showLiveApi, setShowLiveApi] = useState(false);
  const [apiQuery, setApiQuery] = useState('react');
  const [liveJobs, setLiveJobs] = useState([]);
  const [isFetchingJobs, setIsFetchingJobs] = useState(false);
  const [apiError, setApiError] = useState('');

  const handleInsertExample = () => {
    onChangeJobTitle(SAMPLE_JOB_DESCRIPTION.jobTitle);
    onChangeCompany(SAMPLE_JOB_DESCRIPTION.company);
    onChangeJobDescription(SAMPLE_JOB_DESCRIPTION.description);
  };

  const handleSearchLiveJobs = async (e) => {
    e.preventDefault();
    setApiError('');
    setIsFetchingJobs(true);
    try {
      const results = await fetchLiveJobs(apiQuery);
      setLiveJobs(results);
      if (results.length === 0) {
        setApiError('No live jobs matched that keyword. Try "react", "python", or "node".');
      }
    } catch (err) {
      setApiError(err?.message || 'Failed to load live jobs from API.');
    } finally {
      setIsFetchingJobs(false);
    }
  };

  const handleSelectLiveJob = (job) => {
    onChangeJobTitle(job.title);
    onChangeCompany(job.company);
    onChangeJobDescription(job.description);
    setShowLiveApi(false);
  };

  const parsedCustomTags = parseCustomSkills(customSkillsInput);

  return (
    <section className="card" aria-labelledby="jd-card-title">
      <div className="card-header">
        <div>
          <h2 id="jd-card-title" className="card-title">
            <Briefcase size={18} aria-hidden="true" />
            <span>Target Job Description</span>
          </h2>
          <p className="card-subtitle">
            Paste role details, insert an example, or fetch real postings via live API.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setShowLiveApi((prev) => !prev)}
          >
            <Globe size={14} aria-hidden="true" />
            <span>Fetch Live Jobs (API)</span>
          </button>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleInsertExample}
          >
            <Sparkles size={14} aria-hidden="true" />
            <span>Insert Example</span>
          </button>

          {(jobTitle || company || jobDescription || customSkillsInput) && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={onClear}
            >
              <Eraser size={14} aria-hidden="true" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {showLiveApi && (
        <div className="live-jobs-panel">
          <form onSubmit={handleSearchLiveJobs} className="live-jobs-search-row">
            <input
              type="text"
              className="input"
              style={{ flex: 1, minWidth: '170px' }}
              placeholder="Search live remote jobs (e.g., react, python)..."
              value={apiQuery}
              onChange={(e) => setApiQuery(e.target.value)}
              aria-label="Live job search keyword"
            />
            <button
              type="submit"
              className="btn btn-primary btn-sm"
              disabled={isFetchingJobs}
            >
              {isFetchingJobs ? (
                <>
                  <Loader2 size={14} className="spin" aria-hidden="true" />
                  <span>Fetching...</span>
                </>
              ) : (
                <span>Search API</span>
              )}
            </button>
          </form>

          {apiError && (
            <div
              className="alert alert-error"
              role="alert"
              style={{ marginTop: '10px', padding: '8px 10px' }}
            >
              <AlertCircle size={15} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>{apiError}</span>
            </div>
          )}

          {liveJobs.length > 0 && (
            <div className="live-jobs-list">
              {liveJobs.map((job) => (
                <div key={job.id} className="live-job-item">
                  <div style={{ minWidth: 0 }}>
                    <div className="live-job-title">{job.title}</div>
                    <div className="live-job-meta">
                      {job.company} • {job.location}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleSelectLiveJob(job)}
                  >
                    Use Job
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="form-group">
        <label htmlFor="job-title-input" className="form-label">
          <span>Job Title</span>
          <span className="form-label-optional">Recommended</span>
        </label>
        <input
          id="job-title-input"
          type="text"
          className="input"
          placeholder="e.g., Frontend Developer Intern"
          value={jobTitle}
          onChange={(e) => onChangeJobTitle(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label htmlFor="company-input" className="form-label">
          <span>Company Name</span>
          <span className="form-label-optional">Optional</span>
        </label>
        <input
          id="company-input"
          type="text"
          className="input"
          placeholder="e.g., BrightStack Labs"
          value={company}
          onChange={(e) => onChangeCompany(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label htmlFor="jd-textarea" className="form-label">
          <span>Job Description</span>
          <span className="form-label-optional">Required</span>
        </label>
        <textarea
          id="jd-textarea"
          className="textarea"
          placeholder="Paste the full job responsibilities, required technologies, and qualifications here..."
          value={jobDescription}
          onChange={(e) => onChangeJobDescription(e.target.value)}
        />
        <div className="form-helper">
          <span>
            Skills under &ldquo;Nice to Have&rdquo; or &ldquo;Preferred&rdquo; are scored as bonus skills separately.
          </span>
          <span>{jobDescription.length} chars</span>
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="custom-skills-input" className="form-label">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Tag size={14} aria-hidden="true" />
            <span>Custom Target Skills</span>
          </span>
          <span className="form-label-optional">Optional • Comma-separated</span>
        </label>
        <input
          id="custom-skills-input"
          type="text"
          className="input"
          placeholder="e.g., Selenium, AutoCAD, Jira, Redux"
          value={customSkillsInput}
          onChange={(e) => onChangeCustomSkills(e.target.value)}
        />
        {parsedCustomTags.length > 0 ? (
          <div className="skill-badge-list" style={{ marginTop: '6px' }}>
            {parsedCustomTags.map((tag) => (
              <span key={tag} className="status-pill neutral">
                + {tag}
              </span>
            ))}
          </div>
        ) : (
          <span className="form-helper">
            Add domain-specific tools or frameworks not yet in the built-in dictionary.
          </span>
        )}
      </div>
    </section>
  );
}
