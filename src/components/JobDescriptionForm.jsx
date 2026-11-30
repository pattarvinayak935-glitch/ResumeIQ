import React from 'react';
import { Briefcase, Sparkles, Eraser, Tag } from 'lucide-react';
import { SAMPLE_JOB_DESCRIPTION } from '../utils/skillDictionary.js';
import { parseCustomSkills } from '../utils/analyzeResume.js';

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
  const handleInsertExample = () => {
    onChangeJobTitle(SAMPLE_JOB_DESCRIPTION.jobTitle);
    onChangeCompany(SAMPLE_JOB_DESCRIPTION.company);
    onChangeJobDescription(SAMPLE_JOB_DESCRIPTION.description);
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
            Paste the role details and required skills you are applying for.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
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
