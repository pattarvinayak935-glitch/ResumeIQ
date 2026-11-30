import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  XCircle,
  ChevronDown,
  ChevronUp,
  Sparkles,
  FileCheck,
  AlertTriangle,
} from 'lucide-react';

const BULLET_EXAMPLES = [
  {
    context: 'Frontend Project',
    weak: 'Worked on a React website for college project and fixed some bugs.',
    strong:
      'Built a responsive React student portal with reusable components and REST API integration, reducing page load time by 28% for 200+ active users.',
  },
  {
    context: 'Backend & Database',
    weak: 'Responsible for database and login system in Node.js.',
    strong:
      'Designed a MySQL schema and implemented JWT authentication in Node.js and Express across 8 REST API endpoints with input validation.',
  },
  {
    context: 'Data Analysis',
    weak: 'Analyzed sales data using Python and Excel.',
    strong:
      'Cleaned and analyzed 15,000+ retail records using Python (Pandas, NumPy) and built an interactive Power BI dashboard highlighting top revenue trends.',
  },
];

const ACTION_VERBS = {
  'Engineering & Building': [
    'Architected',
    'Built',
    'Developed',
    'Engineered',
    'Implemented',
    'Integrated',
    'Automated',
  ],
  'Improving & Optimizing': [
    'Accelerated',
    'Decreased',
    'Enhanced',
    'Optimized',
    'Refactored',
    'Streamlined',
    'Resolved',
  ],
  'Collaboration & Leadership': [
    'Collaborated',
    'Coordinated',
    'Led',
    'Mentored',
    'Presented',
    'Documented',
    'Reviewed',
  ],
};

const ACCORDION_GUIDES = [
  {
    id: 'ats',
    title: 'ATS-Friendly Formatting Tips',
    content:
      'Use a clean single-column layout with standard section headings (Education, Skills, Projects, Experience). Export as a text-selectable PDF—avoid scanned images, heavy multi-column tables, skill progress bars, or decorative icons that Applicant Tracking Systems cannot parse.',
  },
  {
    id: 'quantify',
    title: 'How to Quantify Achievements as a Student',
    content:
      'Even without full-time work experience, you can measure impact: number of API endpoints built, dataset size processed, Lighthouse performance score improved, team size collaborated with, or number of students/users who tested your project.',
  },
  {
    id: 'mistakes',
    title: 'Common Resume Mistakes to Avoid',
    content:
      'Avoid vague buzzwords ("hardworking team player") without proof, listing skills you cannot explain in an interview, inconsistent date formats, spelling mistakes, and submitting the exact same generic resume to every job posting.',
  },
];

export default function Tips({ onNavigate }) {
  const [openAccordion, setOpenAccordion] = useState('ats');

  return (
    <div className="page-stack">
      <div className="page-intro">
        <div>
          <h2 className="page-heading">Resume Writing &amp; ATS Guide</h2>
          <p className="page-subheading">
            Practical, student-friendly strategies to pass automated keyword screening and stand out to recruiters.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => onNavigate('analyzer')}
        >
          <Sparkles size={15} aria-hidden="true" />
          <span>Test Your Resume</span>
        </button>
      </div>

      {/* Core Principles */}
      <div className="tips-grid">
        <section className="card">
          <div className="card-header">
            <h3 className="card-title">
              <FileCheck size={18} style={{ color: 'var(--accent-primary)' }} />
              <span>How to Write a Strong Student Resume</span>
            </h3>
          </div>
          <p className="text-secondary" style={{ fontSize: '0.9rem', marginBottom: '12px' }}>
            Keep your resume to <strong>1 page</strong> with crisp hierarchy: Header &amp; links
            (GitHub/LinkedIn), Education, Technical Skills, Projects, and Experience or
            Certifications.
          </p>
          <div className="alert alert-info">
            <span>
              <strong>Rule of thumb:</strong> Every bullet should answer <em>What did you build?</em>,{' '}
              <em>Which tools did you use?</em>, and <em>What was the outcome?</em>
            </span>
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <h3 className="card-title">
              <BookOpen size={18} style={{ color: 'var(--accent-primary)' }} />
              <span>Tailoring to a Job Description</span>
            </h3>
          </div>
          <p className="text-secondary" style={{ fontSize: '0.9rem', marginBottom: '12px' }}>
            Read the job description carefully and identify the top 6–8 required technical
            skills. Ensure the ones you genuinely know appear in both your{' '}
            <strong>Skills</strong> list and your <strong>Project</strong> bullets using exact
            terminology.
          </p>
          <div className="alert alert-warning">
            <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>
              Never add skills you have never used just to boost a keyword score—interviewers will test them.
            </span>
          </div>
        </section>
      </div>

      {/* Weak vs Improved Bullet Points */}
      <section className="card" aria-labelledby="bullets-heading">
        <div className="card-header">
          <div>
            <h3 id="bullets-heading" className="card-title">
              Writing Impactful Bullet Points
            </h3>
            <p className="card-subtitle">
              Formula: Action Verb + Technical Implementation + Measurable Impact
            </p>
          </div>
        </div>

        <div className="recent-list">
          {BULLET_EXAMPLES.map((ex) => (
            <div key={ex.context} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span
                style={{
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  color: 'var(--text-muted)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                }}
              >
                {ex.context}
              </span>
              <div className="bullet-compare-grid">
                <div className="bullet-box weak">
                  <div className="bullet-box-label">
                    <XCircle size={14} aria-hidden="true" />
                    <span>Weak Bullet</span>
                  </div>
                  <p>{ex.weak}</p>
                </div>

                <div className="bullet-box strong">
                  <div className="bullet-box-label">
                    <CheckCircle2 size={14} aria-hidden="true" />
                    <span>Improved Bullet</span>
                  </div>
                  <p>{ex.strong}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Action Verbs + Accordions */}
      <div className="tips-grid">
        <section className="card" aria-labelledby="verbs-heading">
          <div className="card-header">
            <div>
              <h3 id="verbs-heading" className="card-title">
                Strong Action Verbs
              </h3>
              <p className="card-subtitle">
                Start every bullet point with a concrete verb.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {Object.entries(ACTION_VERBS).map(([group, verbs]) => (
              <div key={group}>
                <div
                  style={{
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    marginBottom: '6px',
                    color: 'var(--text-primary)',
                  }}
                >
                  {group}
                </div>
                <div className="skill-badge-list">
                  {verbs.map((verb) => (
                    <span key={verb} className="status-pill neutral">
                      {verb}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="card" aria-labelledby="guides-heading">
          <div className="card-header">
            <div>
              <h3 id="guides-heading" className="card-title">
                ATS &amp; Mistake Checklist
              </h3>
              <p className="card-subtitle">
                Expand each topic for formatting and review guidelines.
              </p>
            </div>
          </div>

          <div className="accordion-list">
            {ACCORDION_GUIDES.map((item) => {
              const isOpen = openAccordion === item.id;
              return (
                <div key={item.id} className="accordion-item">
                  <button
                    type="button"
                    className="accordion-trigger"
                    aria-expanded={isOpen}
                    onClick={() =>
                      setOpenAccordion(isOpen ? null : item.id)
                    }
                  >
                    <span>{item.title}</span>
                    {isOpen ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
                  </button>
                  {isOpen && (
                    <div className="accordion-content">{item.content}</div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
