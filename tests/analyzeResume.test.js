import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeResume,
  extractSkillsFromText,
  splitJobDescriptionSections,
  parseCustomSkills,
} from '../src/utils/analyzeResume.js';
import {
  createBackupPayload,
  parseBackupPayload,
} from '../src/utils/storage.js';
import { SAMPLE_JOB_DESCRIPTION } from '../src/utils/skillDictionary.js';
import { stripHtmlToText } from '../src/utils/jobsApi.js';
import { buildReportEmailBody } from '../src/utils/emailService.js';
import { hashPassword } from '../src/utils/supabaseClient.js';

test('token boundaries prevent false substring matches', () => {
  const skills = extractSkillsFromText(
    'Built CSS and React layouts. Used MySQL and JavaScript while going to college.'
  );
  const names = skills.map((s) => s.name);

  assert.equal(names.includes('CSS'), true);
  assert.equal(names.includes('React'), true);
  assert.equal(names.includes('MySQL'), true);
  assert.equal(names.includes('JavaScript'), true);

  assert.equal(names.includes('C'), false, 'C should not match CSS/React');
  assert.equal(names.includes('Java'), false, 'Java should not match JavaScript');
  assert.equal(names.includes('SQL'), false, 'SQL should not match MySQL');
  assert.equal(names.includes('Go'), false, 'Go should not match going');
});

test('trailing sentence punctuation does not block skill detection', () => {
  const skills = extractSkillsFromText('Proficient in Git. Experience with REST API.');
  const names = skills.map((s) => s.name);
  assert.deepEqual(names, ['REST API', 'Git']);
});

test('splits Required vs Nice-to-Have sections cleanly', () => {
  const { requiredText, preferredText } = splitJobDescriptionSections(
    SAMPLE_JOB_DESCRIPTION.description
  );

  assert.equal(requiredText.includes('React'), true);
  assert.equal(preferredText.includes('Firebase'), true);

  const result = analyzeResume({
    resumeText:
      'B.Tech CS student. Skills: HTML, CSS, JavaScript, React, Responsive Design, Git, GitHub, VS Code, REST API, Postman.',
    jobDescription: SAMPLE_JOB_DESCRIPTION.description,
    jobTitle: SAMPLE_JOB_DESCRIPTION.jobTitle,
    company: SAMPLE_JOB_DESCRIPTION.company,
  });

  // All 10 required skills matched; Node.js, Firebase, Figma are in Nice to Have
  assert.equal(result.matchScore, 100);
  assert.equal(result.matchLabel, 'Excellent Match');
  assert.equal(result.preferredMissingSkills.length, 3);
});

test('supports custom target skills alongside JD extraction', () => {
  const parsed = parseCustomSkills('Selenium, Jira, selenium, ');
  assert.deepEqual(parsed, ['Selenium', 'Jira']);

  const result = analyzeResume({
    resumeText: 'QA Intern experienced with Python and Selenium test suites.',
    jobDescription: 'Looking for Python testing skills.',
    jobTitle: 'QA Intern',
    customSkills: parsed,
  });

  const matchedNames = result.matchedSkills.map((s) => s.name);
  const missingNames = result.missingSkills.map((s) => s.name);

  assert.equal(matchedNames.includes('Python'), true);
  assert.equal(matchedNames.includes('Selenium'), true);
  assert.equal(missingNames.includes('Jira'), true);
  assert.equal(result.matchScore, 67);
});

test('handles zero-skill job descriptions gracefully and deterministically', () => {
  const input = {
    resumeText: 'Motivated student with strong communication and teamwork.',
    jobDescription: 'Seeking an enthusiastic intern with problem-solving mindset.',
    jobTitle: 'General Intern',
  };

  const first = analyzeResume(input);
  const second = analyzeResume(input);

  assert.equal(first.hasRequiredSkills, false);
  assert.equal(first.matchScore, 0);
  assert.equal(first.matchLabel, 'No Skills Detected');
  assert.equal(first.matchScore, second.matchScore);
  assert.deepEqual(first.matchedSkills, second.matchedSkills);
});

test('validates JSON backup payloads and rejects malformed backups', () => {
  const sampleRecord = analyzeResume({
    resumeText: 'Skills: HTML, CSS, JavaScript.',
    jobDescription: 'Requires HTML, CSS.',
    jobTitle: 'Web Intern',
  });

  const payload = createBackupPayload([sampleRecord], {
    displayName: 'Aarav',
    email: 'aarav@college.edu',
    theme: 'dark',
  });

  const restored = parseBackupPayload(JSON.stringify(payload));
  assert.equal(restored.history.length, 1);
  assert.equal(restored.history[0].jobTitle, 'Web Intern');
  assert.equal(restored.settings.theme, 'dark');

  assert.throws(() => parseBackupPayload('{bad json'));
  assert.throws(() => parseBackupPayload(JSON.stringify({ invalid: true })));
});

test('strips HTML from live Jobs API descriptions and formats report email body', async () => {
  const clean = stripHtmlToText(
    '<h3>Requirements</h3><ul><li>React &amp; JavaScript</li><li>REST API</li></ul>'
  );
  assert.equal(clean.includes('React & JavaScript'), true);
  assert.equal(clean.includes('<ul>'), false);

  const report = analyzeResume({
    resumeText: 'Skills: HTML, CSS, React.',
    jobDescription: 'Requires HTML, CSS, React, Node.js.',
    jobTitle: 'Frontend Developer',
    company: 'Acme Corp',
  });

  const emailBody = buildReportEmailBody(report);
  assert.equal(emailBody.includes('Frontend Developer (Acme Corp)'), true);
  assert.equal(emailBody.includes('Match Score: 75%'), true);
  assert.equal(emailBody.includes('Missing Required Skills (1): Node.js'), true);

  const hashA = await hashPassword('secret123');
  const hashB = await hashPassword('secret123');
  assert.equal(hashA.length, 64);
  assert.equal(hashA, hashB);
});
