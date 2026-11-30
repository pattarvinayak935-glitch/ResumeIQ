import { SKILL_DICTIONARY } from './skillDictionary.js';

/**
 * Escapes special regex characters in a skill alias (for example C++, C#, Node.js).
 */
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Checks whether a token/alias appears in text with strict token boundaries
 * so "C" does not match "CSS" or "React", and "Java" does not match "JavaScript".
 */
function hasTokenMatch(text, token, caseSensitive = false) {
  const escaped = escapeRegex(token);
  const flags = caseSensitive ? '' : 'i';
  // Prevent matching inside words, numbers, or symbol-attached identifiers like C++, C#, Node.js
  // while still allowing trailing sentence punctuation such as "Git." or "REST API."
  const pattern = new RegExp(
    `(?<![a-zA-Z0-9_+#.-])${escaped}(?![a-zA-Z0-9_+#-]|\\.[a-zA-Z0-9_])`,
    flags
  );
  return pattern.test(text);
}

/**
 * Splits a job description into Required vs. Preferred ("Nice to Have") sections
 * so optional bonus skills do not unfairly penalize the core match score.
 */
export function splitJobDescriptionSections(jobDescription) {
  if (!jobDescription || typeof jobDescription !== 'string') {
    return { requiredText: '', preferredText: '' };
  }

  const lines = jobDescription.split(/\r?\n/);
  const requiredLines = [];
  const preferredLines = [];

  const preferredHeadingRegex =
    /^\s*(nice to have|preferred(\s+skills|\s+qualifications)?|bonus(\s+skills)?|good to have|desired(\s+skills)?|optional(\s+skills)?|plus)\s*:?\s*$/i;
  const preferredInlineRegex =
    /^\s*(nice to have|preferred|bonus|good to have)\s*:\s*(.+)$/i;
  const requiredHeadingRegex =
    /^\s*(required(\s+skills|\s+qualifications)?|requirements|must have|responsibilities|qualifications|what you['’]?ll bring|minimum qualifications)\s*:?\s*$/i;

  let inPreferredSection = false;

  for (const line of lines) {
    if (preferredHeadingRegex.test(line)) {
      inPreferredSection = true;
      continue;
    }

    const inlineMatch = line.match(preferredInlineRegex);
    if (inlineMatch) {
      inPreferredSection = true;
      preferredLines.push(inlineMatch[2]);
      continue;
    }

    if (requiredHeadingRegex.test(line)) {
      inPreferredSection = false;
      continue;
    }

    if (inPreferredSection) {
      preferredLines.push(line);
    } else {
      requiredLines.push(line);
    }
  }

  return {
    requiredText: requiredLines.join('\n').trim(),
    preferredText: preferredLines.join('\n').trim(),
  };
}

/**
 * Extracts recognized skills from raw text using the skill dictionary.
 * Deterministic: identical text always produces identical results.
 */
export function extractSkillsFromText(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    return [];
  }

  const normalizedText = rawText.replace(/\s+/g, ' ').trim();
  if (!normalizedText) {
    return [];
  }

  const detected = [];

  for (const skill of SKILL_DICTIONARY) {
    const matchedAlias = skill.aliases.some((alias) =>
      hasTokenMatch(normalizedText, alias, false)
    );

    const matchedCaseSensitive = Array.isArray(skill.caseSensitiveTokens)
      ? skill.caseSensitiveTokens.some((token) =>
          hasTokenMatch(normalizedText, token, true)
        )
      : false;

    if (matchedAlias || matchedCaseSensitive) {
      detected.push({
        name: skill.name,
        category: skill.category,
      });
    }
  }

  return detected;
}

/**
 * Parses comma-separated custom target skills and deduplicates them.
 */
export function parseCustomSkills(input) {
  const list = Array.isArray(input)
    ? input
    : typeof input === 'string'
      ? input.split(',')
      : [];

  const seen = new Set();
  const cleaned = [];

  for (const raw of list) {
    if (typeof raw !== 'string') continue;
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      cleaned.push(trimmed);
    }
  }

  return cleaned;
}

/**
 * Maps a numeric score (0-100) to a consistent status label and badge variant.
 */
export function getMatchClassification(score, hasRequiredSkills = true) {
  if (!hasRequiredSkills) {
    return {
      label: 'No Skills Detected',
      tier: 'neutral',
      summary: 'No recognized skills were found in the job description.',
    };
  }

  if (score >= 80) {
    return {
      label: 'Excellent Match',
      tier: 'excellent',
      summary: 'Your resume covers almost all key requirements for this role.',
    };
  }

  if (score >= 60) {
    return {
      label: 'Strong Match',
      tier: 'strong',
      summary: 'Solid alignment with most required skills; a few gaps can be addressed.',
    };
  }

  if (score >= 40) {
    return {
      label: 'Moderate Match',
      tier: 'moderate',
      summary: 'Partial overlap with the role; highlighting or building missing skills will help.',
    };
  }

  return {
    label: 'Low Match',
    tier: 'low',
    summary: 'Several core skills from the job description are currently missing from your resume.',
  };
}

/**
 * Detects factual resume strengths strictly from patterns present in the resume text.
 * Never claims qualifications that were not observed in the resume.
 */
function detectResumeStrengths(resumeText, resumeSkills, matchedSkills) {
  const strengths = [];
  const lower = resumeText.toLowerCase();

  if (matchedSkills.length > 0) {
    strengths.push(
      `Matches ${matchedSkills.length} required ${
        matchedSkills.length === 1 ? 'skill' : 'skills'
      } listed for this role (${matchedSkills
        .slice(0, 4)
        .map((s) => s.name)
        .join(', ')}${matchedSkills.length > 4 ? ', ...' : ''}).`
    );
  }

  if (resumeSkills.length >= 5) {
    strengths.push(
      `Strong technical breadth detected (${resumeSkills.length} recognized skills across your resume).`
    );
  } else if (resumeSkills.length > 0) {
    strengths.push(
      `Technical keywords detected (${resumeSkills.map((s) => s.name).join(', ')}).`
    );
  }

  const hasProjects =
    /\b(projects?|capstone|portfolio|built|developed|implemented|created)\b/i.test(
      lower
    );
  if (hasProjects) {
    strengths.push('Project or hands-on implementation keywords detected.');
  }

  const hasEducation =
    /\b(education|university|college|b\.?tech|b\.?e\.?|b\.?sc|m\.?tech|m\.?sc|bachelor|master|diploma|cgpa|gpa)\b/i.test(
      lower
    );
  if (hasEducation) {
    strengths.push('Education background information detected.');
  }

  const hasExperience =
    /\b(experience|intern|internship|employment|worked at|developer|engineer|analyst)\b/i.test(
      lower
    );
  if (hasExperience) {
    strengths.push('Work or internship experience keywords detected.');
  }

  const hasCertifications =
    /\b(certificat(e|ion|ions)|certified|coursera|udemy|aws certified|nptel)\b/i.test(
      lower
    );
  if (hasCertifications) {
    strengths.push('Certifications or course credentials detected.');
  }

  const hasMetrics =
    /(\d+%|\$\d+|\b\d+\+?\s*(users|students|clients|projects|requests|endpoints|hours|months|years)\b)/i.test(
      resumeText
    );
  if (hasMetrics) {
    strengths.push('Measurable numbers or outcome metrics detected.');
  }

  return {
    strengths,
    signals: {
      hasProjects,
      hasEducation,
      hasExperience,
      hasCertifications,
      hasMetrics,
    },
  };
}

/**
 * Generates tailored, rule-based improvement recommendations based on
 * missing skills and detected resume signals.
 */
function generateRecommendations({
  resumeText,
  resumeSkills,
  requiredSkills,
  matchedSkills,
  missingSkills,
  preferredMissingSkills,
  signals,
}) {
  const recommendations = [];
  const wordCount = resumeText.trim().split(/\s+/).filter(Boolean).length;

  // 1. Missing required skills recommendations
  if (requiredSkills.length === 0) {
    recommendations.push({
      priority: 'high',
      title: 'Include a detailed Requirements or Skills section',
      detail:
        'No technical skills from the ResumeIQ dictionary were detected in the job description. Paste the full qualifications section or add Custom Target Skills for an accurate match.',
    });
  } else if (missingSkills.length > 0) {
    const topMissing = missingSkills.slice(0, 4).map((s) => s.name);
    recommendations.push({
      priority: 'high',
      title: `Address ${missingSkills.length} missing required ${
        missingSkills.length === 1 ? 'skill' : 'skills'
      }`,
      detail: `The role requires ${topMissing.join(', ')}${
        missingSkills.length > 4 ? ` (and ${missingSkills.length - 4} more)` : ''
      }. If you have experience with these, add them to your Skills and Project bullets; otherwise consider building a small project to demonstrate them.`,
    });

    const firstMissing = missingSkills[0].name;
    recommendations.push({
      priority: 'high',
      title: `Build or highlight ${firstMissing} experience`,
      detail: `Adding a concrete project bullet or coursework example that demonstrates ${firstMissing} will directly improve keyword alignment for this role.`,
    });
  }

  // 2. Preferred / bonus skills hint
  if (preferredMissingSkills.length > 0) {
    const bonusNames = preferredMissingSkills
      .slice(0, 3)
      .map((s) => s.name)
      .join(', ');
    recommendations.push({
      priority: 'medium',
      title: 'Optional bonus skills to stand out',
      detail: `The job post lists ${bonusNames} as nice-to-have skills. Mentioning familiarity with any of them can give your application an extra edge.`,
    });
  }

  // 3. Highlight matched skills
  if (matchedSkills.length > 0) {
    const topMatched = matchedSkills.slice(0, 4).map((s) => s.name);
    recommendations.push({
      priority: 'medium',
      title: 'Feature matched skills prominently',
      detail: `Your resume already matches ${topMatched.join(
        ', '
      )}. Place these near the top in a dedicated Technical Skills list and reference them inside your project bullets.`,
    });
  }

  // 4. Few technical skills detected
  if (resumeSkills.length < 4) {
    recommendations.push({
      priority: 'high',
      title: 'Add a clear Technical Skills section',
      detail:
        'Very few recognized technical keywords were detected in your resume. List languages, frameworks, databases, and tools explicitly using standard industry names.',
    });
  }

  // 5. Short resume content
  if (wordCount < 150) {
    recommendations.push({
      priority: 'medium',
      title: 'Expand your project and experience descriptions',
      detail: `Your resume text contains ${wordCount} words. Consider expanding project bullet points to explain what you built, which technologies you used, and the outcome.`,
    });
  }

  // 6. Missing measurable achievements
  if (!signals.hasMetrics) {
    recommendations.push({
      priority: 'medium',
      title: 'Quantify your accomplishments with metrics',
      detail:
        'No measurable numbers or percentages were detected. Try adding concrete metrics (for example: "Improved page load speed by 30%" or "Built 6 REST endpoints used by 120 students").',
    });
  }

  // 7. Missing project signals
  if (!signals.hasProjects) {
    recommendations.push({
      priority: 'medium',
      title: 'Include academic or personal projects',
      detail:
        'No project section keywords were detected. Adding 2–3 relevant projects with clear tech stacks helps demonstrate practical ability.',
    });
  }

  return recommendations;
}

/**
 * Runs the complete deterministic client-side resume analysis.
 */
export function analyzeResume({
  resumeText,
  jobDescription,
  jobTitle,
  company = '',
  fileName = 'Uploaded Resume',
  customSkills = [],
}) {
  const cleanResume = (resumeText || '').trim();
  const cleanJobDesc = (jobDescription || '').trim();
  const cleanJobTitle = (jobTitle || '').trim() || 'Target Role';
  const cleanCompany = (company || '').trim();
  const normalizedResume = cleanResume.replace(/\s+/g, ' ');

  const resumeSkills = extractSkillsFromText(cleanResume);
  const { requiredText, preferredText } =
    splitJobDescriptionSections(cleanJobDesc);

  let requiredSkills = extractSkillsFromText(requiredText);
  const rawPreferredSkills = extractSkillsFromText(preferredText);

  // Merge user-supplied custom target skills into required skills without duplicates
  const parsedCustom = parseCustomSkills(customSkills);
  const requiredNamesLower = new Set(
    requiredSkills.map((s) => s.name.toLowerCase())
  );
  const resumeNamesLower = new Set(
    resumeSkills.map((s) => s.name.toLowerCase())
  );

  for (const customName of parsedCustom) {
    const lowerKey = customName.toLowerCase();
    if (!requiredNamesLower.has(lowerKey)) {
      requiredSkills.push({ name: customName, category: 'Custom' });
      requiredNamesLower.add(lowerKey);
    }

    // Check if the custom skill exists in the resume text
    if (
      !resumeNamesLower.has(lowerKey) &&
      hasTokenMatch(normalizedResume, customName, false)
    ) {
      resumeSkills.push({ name: customName, category: 'Custom' });
      resumeNamesLower.add(lowerKey);
    }
  }

  // Preferred skills exclude anything already listed as Required
  const preferredSkills = rawPreferredSkills.filter(
    (s) => !requiredNamesLower.has(s.name.toLowerCase())
  );

  // If the entire JD only had a "Preferred" section and zero Required skills,
  // treat those detected skills as the target set so scoring remains meaningful.
  if (requiredSkills.length === 0 && preferredSkills.length > 0) {
    requiredSkills = [...preferredSkills];
  }

  const matchedSkills = requiredSkills.filter((s) =>
    resumeNamesLower.has(s.name.toLowerCase())
  );
  const missingSkills = requiredSkills.filter(
    (s) => !resumeNamesLower.has(s.name.toLowerCase())
  );

  const preferredMatchedSkills = preferredSkills.filter((s) =>
    resumeNamesLower.has(s.name.toLowerCase())
  );
  const preferredMissingSkills = preferredSkills.filter(
    (s) => !resumeNamesLower.has(s.name.toLowerCase())
  );

  const allTargetNamesLower = new Set([
    ...requiredSkills.map((s) => s.name.toLowerCase()),
    ...preferredSkills.map((s) => s.name.toLowerCase()),
  ]);

  const additionalSkills = resumeSkills.filter(
    (s) => !allTargetNamesLower.has(s.name.toLowerCase())
  );

  const hasRequiredSkills = requiredSkills.length > 0;
  const matchScore = hasRequiredSkills
    ? Math.round((matchedSkills.length / requiredSkills.length) * 100)
    : 0;

  const classification = getMatchClassification(matchScore, hasRequiredSkills);
  const { strengths, signals } = detectResumeStrengths(
    cleanResume,
    resumeSkills,
    matchedSkills
  );

  const recommendations = generateRecommendations({
    resumeText: cleanResume,
    resumeSkills,
    requiredSkills,
    matchedSkills,
    missingSkills,
    preferredMissingSkills,
    signals,
  });

  const wordCount = cleanResume.split(/\s+/).filter(Boolean).length;

  return {
    id: `res_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    jobTitle: cleanJobTitle,
    company: cleanCompany,
    fileName,
    analyzedAt: new Date().toISOString(),
    matchScore,
    matchLabel: classification.label,
    matchTier: classification.tier,
    matchSummary: classification.summary,
    hasRequiredSkills,
    requiredSkillCount: requiredSkills.length,
    matchedSkills,
    missingSkills,
    preferredMatchedSkills,
    preferredMissingSkills,
    additionalSkills,
    customSkills: parsedCustom,
    resumeSkillCount: resumeSkills.length,
    wordCount,
    strengths,
    recommendations,
    // Store bounded text excerpts only (never binary PDF data)
    resumeExcerpt: cleanResume.slice(0, 1200),
    jobDescriptionExcerpt: cleanJobDesc.slice(0, 1200),
    disclaimer:
      'Keyword-based estimate generated locally in your browser using rule-based matching. Required skills determine the match score, while Nice-to-Have / Preferred sections are tracked separately as bonus skills.',
  };
}
