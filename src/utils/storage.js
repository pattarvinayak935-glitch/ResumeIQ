/**
 * Safe LocalStorage persistence and JSON backup helpers for ResumeIQ.
 * Never throws on malformed JSON or storage quota issues.
 */

const HISTORY_STORAGE_KEY = 'resumeiq_analysis_history_v1';
const SETTINGS_STORAGE_KEY = 'resumeiq_settings_v1';
const MAX_HISTORY_ITEMS = 50;

export const DEFAULT_SETTINGS = {
  displayName: 'Student User',
  email: 'student@college.edu',
  theme: 'light',
};

export function isValidAnalysisRecord(item) {
  return Boolean(
    item &&
      typeof item === 'object' &&
      typeof item.id === 'string' &&
      typeof item.jobTitle === 'string' &&
      typeof item.matchScore === 'number' &&
      Array.isArray(item.matchedSkills) &&
      Array.isArray(item.missingSkills) &&
      Array.isArray(item.additionalSkills) &&
      typeof item.analyzedAt === 'string'
  );
}

/**
 * Loads saved analyses from LocalStorage, safely filtering malformed records.
 */
export function loadAnalysisHistory() {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidAnalysisRecord);
  } catch {
    return [];
  }
}

/**
 * Saves an analysis record to the top of LocalStorage history.
 * Stores only lightweight text/result metadata (no PDF binary data).
 */
export function saveAnalysisRecord(record) {
  try {
    const existing = loadAnalysisHistory();
    const lightweightRecord = {
      ...record,
      resumeExcerpt: (record.resumeExcerpt || '').slice(0, 1200),
      jobDescriptionExcerpt: (record.jobDescriptionExcerpt || '').slice(0, 1200),
    };
    const updated = [
      lightweightRecord,
      ...existing.filter((item) => item.id !== record.id),
    ].slice(0, MAX_HISTORY_ITEMS);

    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return loadAnalysisHistory();
  }
}

/**
 * Deletes a single analysis record by ID.
 */
export function deleteAnalysisRecord(id) {
  try {
    const updated = loadAnalysisHistory().filter((item) => item.id !== id);
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}

/**
 * Clears all stored analysis history.
 */
export function clearAllAnalysisHistory() {
  try {
    window.localStorage.removeItem(HISTORY_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return [];
}

/**
 * Loads user settings safely from LocalStorage.
 */
export function loadUserSettings() {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return { ...DEFAULT_SETTINGS };
    }
    return {
      displayName:
        typeof parsed.displayName === 'string' && parsed.displayName.trim()
          ? parsed.displayName
          : DEFAULT_SETTINGS.displayName,
      email:
        typeof parsed.email === 'string'
          ? parsed.email
          : DEFAULT_SETTINGS.email,
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

/**
 * Saves user settings safely to LocalStorage.
 */
export function saveUserSettings(settings) {
  try {
    const clean = {
      displayName:
        (settings.displayName || '').trim() || DEFAULT_SETTINGS.displayName,
      email: (settings.email || '').trim(),
      theme: settings.theme === 'dark' ? 'dark' : 'light',
    };
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(clean));
    return clean;
  } catch {
    return settings;
  }
}

/**
 * Creates a JSON backup payload from current LocalStorage data.
 */
export function createBackupPayload(history, settings) {
  return {
    app: 'ResumeIQ',
    version: 1,
    exportedAt: new Date().toISOString(),
    history: Array.isArray(history) ? history.filter(isValidAnalysisRecord) : [],
    settings: settings || DEFAULT_SETTINGS,
  };
}

/**
 * Parses and validates a ResumeIQ JSON backup string without mutating storage.
 */
export function parseBackupPayload(jsonText) {
  let parsed;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error('The selected file is not valid JSON.');
  }

  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.history)) {
    throw new Error(
      'Invalid ResumeIQ backup format. Expected a JSON object containing a history array.'
    );
  }

  const validRecords = parsed.history.filter(isValidAnalysisRecord);
  return {
    history: validRecords,
    settings:
      parsed.settings && typeof parsed.settings === 'object'
        ? {
            displayName:
              typeof parsed.settings.displayName === 'string' &&
              parsed.settings.displayName.trim()
                ? parsed.settings.displayName.trim()
                : DEFAULT_SETTINGS.displayName,
            email:
              typeof parsed.settings.email === 'string'
                ? parsed.settings.email.trim()
                : DEFAULT_SETTINGS.email,
            theme: parsed.settings.theme === 'dark' ? 'dark' : 'light',
          }
        : null,
  };
}

/**
 * Merges imported backup records into LocalStorage history and returns the updated array.
 */
export function importBackupIntoStorage(jsonText) {
  const { history: importedRecords, settings: importedSettings } =
    parseBackupPayload(jsonText);

  const existing = loadAnalysisHistory();
  const byId = new Map();

  for (const item of importedRecords) {
    byId.set(item.id, item);
  }
  for (const item of existing) {
    if (!byId.has(item.id)) {
      byId.set(item.id, item);
    }
  }

  const merged = Array.from(byId.values())
    .sort((a, b) => new Date(b.analyzedAt) - new Date(a.analyzedAt))
    .slice(0, MAX_HISTORY_ITEMS);

  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(merged));
  } catch {
    // Ignore storage quota errors
  }

  let savedSettings = null;
  if (importedSettings) {
    savedSettings = saveUserSettings(importedSettings);
  }

  return {
    importedCount: importedRecords.length,
    history: merged,
    settings: savedSettings,
  };
}

/**
 * Triggers a browser download of the JSON backup file.
 */
export function downloadBackupJson(history, settings) {
  const payload = createBackupPayload(history, settings);
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const dateStamp = new Date().toISOString().slice(0, 10);

  const link = document.createElement('a');
  link.href = url;
  link.download = `resumeiq-backup-${dateStamp}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Derives 1-2 character avatar initials from a user's display name.
 */
export function getInitials(name) {
  const parts = (name || 'SU').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SU';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
