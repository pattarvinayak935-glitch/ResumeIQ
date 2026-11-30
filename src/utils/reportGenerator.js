/**
 * Generates downloadable text reports and triggers clean print-to-PDF reports.
 */

export function formatReportDate(isoString) {
  try {
    return new Date(isoString).toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isoString;
  }
}

/**
 * Builds a clean plain-text report and downloads it to the user's computer.
 */
export function downloadTextReport(analysis) {
  if (!analysis) return;

  const lines = [
    '============================================================',
    '               RESUMEIQ — ANALYSIS REPORT',
    '============================================================',
    `Job Title      : ${analysis.jobTitle}`,
    `Company        : ${analysis.company || 'Not specified'}`,
    `Resume File    : ${analysis.fileName || 'Uploaded Resume'}`,
    `Analyzed On    : ${formatReportDate(analysis.analyzedAt)}`,
    '------------------------------------------------------------',
    `MATCH SCORE    : ${analysis.matchScore}% (${analysis.matchLabel})`,
    `SUMMARY        : ${analysis.matchSummary}`,
    '',
    `MATCHED SKILLS (${analysis.matchedSkills.length}):`,
    analysis.matchedSkills.length > 0
      ? `  - ${analysis.matchedSkills.map((s) => `${s.name} [${s.category}]`).join('\n  - ')}`
      : '  (None detected)',
    '',
    `MISSING REQUIRED SKILLS (${analysis.missingSkills.length}):`,
    analysis.missingSkills.length > 0
      ? `  - ${analysis.missingSkills.map((s) => `${s.name} [${s.category}]`).join('\n  - ')}`
      : '  (None — all detected requirements matched!)',
    '',
    ...(analysis.preferredMatchedSkills?.length ||
    analysis.preferredMissingSkills?.length
      ? [
          `PREFERRED / NICE-TO-HAVE SKILLS (Matched: ${
            analysis.preferredMatchedSkills?.length || 0
          }, Missing: ${analysis.preferredMissingSkills?.length || 0}):`,
          ...(analysis.preferredMatchedSkills || []).map(
            (s) => `  + [Matched] ${s.name} [${s.category}]`
          ),
          ...(analysis.preferredMissingSkills || []).map(
            (s) => `  - [Optional] ${s.name} [${s.category}]`
          ),
          '',
        ]
      : []),
    `ADDITIONAL RESUME SKILLS (${analysis.additionalSkills.length}):`,
    analysis.additionalSkills.length > 0
      ? `  - ${analysis.additionalSkills.map((s) => `${s.name} [${s.category}]`).join('\n  - ')}`
      : '  (None)',
    '',
    'RESUME STRENGTHS DETECTED:',
    ...(analysis.strengths && analysis.strengths.length > 0
      ? analysis.strengths.map((item) => `  * ${item}`)
      : ['  * No specific structural signals detected.']),
    '',
    'IMPROVEMENT RECOMMENDATIONS:',
    ...(analysis.recommendations && analysis.recommendations.length > 0
      ? analysis.recommendations.map(
          (rec, idx) =>
            `  ${idx + 1}. [${rec.priority.toUpperCase()}] ${rec.title}\n     ${rec.detail}`
        )
      : ['  * Keep tailoring your resume to the role.']),
    '',
    '------------------------------------------------------------',
    `Note: ${analysis.disclaimer}`,
    '============================================================',
  ];

  const blob = new Blob([lines.join('\n')], {
    type: 'text/plain;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const safeTitle = (analysis.jobTitle || 'resume-analysis')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const link = document.createElement('a');
  link.href = url;
  link.download = `ResumeIQ-${safeTitle || 'report'}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Uses the browser's print dialog so the user can save a formatted PDF report
 * via the print-optimized stylesheet.
 */
export function printAnalysisReport() {
  window.print();
}
