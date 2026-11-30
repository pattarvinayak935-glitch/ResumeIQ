import React, { useState } from 'react';
import { Loader2, Play, ShieldCheck, AlertCircle } from 'lucide-react';
import ResumeUploader from '../components/ResumeUploader.jsx';
import JobDescriptionForm from '../components/JobDescriptionForm.jsx';
import { analyzeResume, parseCustomSkills } from '../utils/analyzeResume.js';

export default function Analyzer({ onAnalysisComplete }) {
  const [resumeFile, setResumeFile] = useState(null);
  const [resumeText, setResumeText] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);

  const [jobTitle, setJobTitle] = useState('');
  const [company, setCompany] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [customSkillsInput, setCustomSkillsInput] = useState('');

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [validationError, setValidationError] = useState('');

  const hasValidResume = resumeText.trim().length > 0 && !isExtracting;
  const hasJobDescription = jobDescription.trim().length > 0;
  const canAnalyze = hasValidResume && hasJobDescription && !isAnalyzing;

  const handleFileExtracted = ({ fileMeta, text }) => {
    setResumeFile(fileMeta);
    setResumeText(text);
    setValidationError('');
  };

  const handleClearFile = () => {
    setResumeFile(null);
    setResumeText('');
    setValidationError('');
  };

  const handleClearJD = () => {
    setJobTitle('');
    setCompany('');
    setJobDescription('');
    setCustomSkillsInput('');
    setValidationError('');
  };

  const handleRunAnalysis = () => {
    if (!hasValidResume) {
      setValidationError(
        'Please upload a readable PDF/TXT resume or paste your resume text before starting analysis.'
      );
      return;
    }

    if (!hasJobDescription) {
      setValidationError(
        'Please paste a job description to compare against your resume.'
      );
      return;
    }

    setValidationError('');
    setIsAnalyzing(true);

    window.setTimeout(() => {
      const result = analyzeResume({
        resumeText,
        jobDescription,
        jobTitle,
        company,
        fileName: resumeFile?.name || 'Uploaded Resume',
        customSkills: parseCustomSkills(customSkillsInput),
      });
      setIsAnalyzing(false);
      onAnalysisComplete(result);
    }, 300);
  };

  return (
    <div className="page-stack">
      <div className="page-intro">
        <div>
          <h2 className="page-heading">Resume Analyzer</h2>
          <p className="page-subheading">
            Upload or paste your resume and compare it with a target job description using transparent keyword matching.
          </p>
        </div>
      </div>

      {validationError && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{validationError}</span>
        </div>
      )}

      <div className="analyzer-grid">
        <ResumeUploader
          fileMeta={resumeFile}
          extractedText={resumeText}
          isExtracting={isExtracting}
          onExtractingChange={setIsExtracting}
          onFileExtracted={handleFileExtracted}
          onClearFile={handleClearFile}
        />

        <JobDescriptionForm
          jobTitle={jobTitle}
          company={company}
          jobDescription={jobDescription}
          customSkillsInput={customSkillsInput}
          onChangeJobTitle={setJobTitle}
          onChangeCompany={setCompany}
          onChangeJobDescription={setJobDescription}
          onChangeCustomSkills={setCustomSkillsInput}
          onClear={handleClearJD}
        />
      </div>

      <div className="analyzer-submit-bar">
        <div className="analyzer-submit-note">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
            <ShieldCheck size={16} style={{ color: 'var(--accent-primary)' }} />
            <span>
              Runs 100% locally in your browser. Your resume is never uploaded to any external server.
            </span>
          </span>
        </div>

        <button
          type="button"
          className="btn btn-primary btn-lg"
          disabled={!canAnalyze}
          onClick={handleRunAnalysis}
        >
          {isAnalyzing ? (
            <>
              <Loader2 size={18} className="spin" aria-hidden="true" />
              <span>Analyzing Resume...</span>
            </>
          ) : (
            <>
              <Play size={18} aria-hidden="true" />
              <span>Analyze Resume</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
