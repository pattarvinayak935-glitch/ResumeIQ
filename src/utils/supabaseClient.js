/**
 * Supabase REST Client + Authentication & Database Persistence for ResumeIQ.
 *
 * Reads credentials from Vite env vars (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)
 * or optional runtime overrides stored in LocalStorage (for easy demo setup).
 * Falls back safely to local browser auth/storage if Supabase is not configured yet.
 */

const DB_CONFIG_KEY = 'resumeiq_supabase_config_v1';
const LOCAL_USERS_KEY = 'resumeiq_local_users_v1';
const SESSION_USER_KEY = 'resumeiq_active_user_v1';

/**
 * Normalizes common Supabase URL paste mistakes:
 * - Missing https:// prefix
 * - Pasting dashboard URL (https://supabase.com/dashboard/project/<ref>)
 * - Pasting trailing /rest/v1 or slashes
 */
export function normalizeSupabaseUrl(rawUrl) {
  let clean = (rawUrl || '').trim();
  if (!clean) return '';

  const dashboardMatch = clean.match(
    /supabase\.com\/dashboard\/project\/([a-z0-9]+)/i
  );
  if (dashboardMatch) {
    return `https://${dashboardMatch[1]}.supabase.co`;
  }

  if (!/^https?:\/\//i.test(clean)) {
    clean = `https://${clean}`;
  }

  clean = clean.replace(/\/+$/, '').replace(/\/rest\/v1$/i, '');
  return clean;
}

export function getSupabaseConfig() {
  const envUrl =
    typeof import.meta !== 'undefined' && import.meta.env
      ? normalizeSupabaseUrl(import.meta.env.VITE_SUPABASE_URL || '')
      : '';
  const envKey =
    typeof import.meta !== 'undefined' && import.meta.env
      ? (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim()
      : '';

  let stored = { url: '', anonKey: '' };
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(DB_CONFIG_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          stored = {
            url:
              typeof parsed.url === 'string'
                ? normalizeSupabaseUrl(parsed.url)
                : '',
            anonKey:
              typeof parsed.anonKey === 'string' ? parsed.anonKey.trim() : '',
          };
        }
      }
    }
  } catch {
    // Ignore storage read issues
  }

  // Runtime override takes precedence if explicitly saved in UI, else env vars
  const hasOverride = Boolean(stored.url && stored.anonKey);
  const url = hasOverride ? stored.url : envUrl;
  const anonKey = hasOverride ? stored.anonKey : envKey;

  return {
    url,
    anonKey,
    configured: Boolean(url && anonKey),
    source: hasOverride ? 'local' : envUrl && envKey ? 'env' : 'none',
  };
}

export function saveSupabaseConfigOverride(url, anonKey) {
  try {
    const clean = {
      url: normalizeSupabaseUrl(url),
      anonKey: (anonKey || '').trim(),
    };
    if (!clean.url && !clean.anonKey) {
      window.localStorage.removeItem(DB_CONFIG_KEY);
    } else {
      window.localStorage.setItem(DB_CONFIG_KEY, JSON.stringify(clean));
    }
  } catch {
    // Ignore storage errors
  }
}

/**
 * Hashes a password with SHA-256 using the browser Web Crypto API.
 */
export async function hashPassword(password) {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function supabaseFetch(path, options = {}) {
  const { url, anonKey, configured } = getSupabaseConfig();
  if (!configured) {
    throw new Error('Supabase database is not configured.');
  }

  const authHeaders = {
    apikey: anonKey,
    'Content-Type': 'application/json',
  };
  // Legacy JWT anon keys (eyJ...) also expect Bearer token; publishable keys use apikey only
  if (anonKey.startsWith('eyJ')) {
    authHeaders.Authorization = `Bearer ${anonKey}`;
  }

  const endpoint = `${url}/rest/v1/${path}`;
  const response = await fetch(endpoint, {
    ...options,
    headers: {
      ...authHeaders,
      ...(options.headers || {}),
    },
  });

  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!response.ok) {
    const tableName = path.split('?')[0];
    const message =
      (data && (data.message || data.hint || data.error_description)) ||
      (response.status === 404
        ? `Database endpoint not found (404) for "${tableName}". Verify VITE_SUPABASE_URL is https://<project-id>.supabase.co and schema.sql was executed.`
        : `Database request failed (${response.status}).`);
    throw new Error(message);
  }

  return data;
}

// Local user registry fallback when Supabase is not configured yet
function loadLocalUsers() {
  try {
    const raw = window.localStorage.getItem(LOCAL_USERS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalUsers(users) {
  try {
    window.localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage errors
  }
}

export function loadSavedSessionUser() {
  try {
    const raw = window.localStorage.getItem(SESSION_USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && parsed.username ? parsed : null;
  } catch {
    return null;
  }
}

export function persistSessionUser(user) {
  try {
    if (!user) {
      window.localStorage.removeItem(SESSION_USER_KEY);
    } else {
      window.localStorage.setItem(SESSION_USER_KEY, JSON.stringify(user));
    }
  } catch {
    // Ignore storage errors
  }
}

/**
 * Registers a new user account in Supabase (`app_users`) or local fallback.
 */
export async function registerUser({ username, password, fullName, email }) {
  const cleanUsername = (username || '').trim().toLowerCase();
  const cleanFullName = (fullName || '').trim() || cleanUsername;
  const cleanEmail = (email || '').trim();

  if (cleanUsername.length < 3) {
    throw new Error('Username must be at least 3 characters.');
  }
  if (!password || password.length < 4) {
    throw new Error('Password must be at least 4 characters.');
  }

  const passwordHash = await hashPassword(password);
  const { configured } = getSupabaseConfig();

  if (configured) {
    const existing = await supabaseFetch(
      `app_users?username=eq.${encodeURIComponent(cleanUsername)}&select=id`
    );
    if (Array.isArray(existing) && existing.length > 0) {
      throw new Error('That username is already taken. Please choose another.');
    }

    const inserted = await supabaseFetch('app_users', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({
        username: cleanUsername,
        password_hash: passwordHash,
        full_name: cleanFullName,
        email: cleanEmail,
      }),
    });

    const row = Array.isArray(inserted) ? inserted[0] : inserted;
    const sessionUser = {
      id: row.id,
      username: row.username,
      fullName: row.full_name || cleanFullName,
      email: row.email || cleanEmail,
      mode: 'supabase',
    };
    persistSessionUser(sessionUser);
    return sessionUser;
  }

  // Fallback local demo user store
  const users = loadLocalUsers();
  if (users.some((u) => u.username === cleanUsername)) {
    throw new Error('That username already exists locally.');
  }

  const localUser = {
    id: `local_${Date.now()}`,
    username: cleanUsername,
    password_hash: passwordHash,
    full_name: cleanFullName,
    email: cleanEmail,
    created_at: new Date().toISOString(),
  };
  saveLocalUsers([localUser, ...users]);

  const sessionUser = {
    id: localUser.id,
    username: localUser.username,
    fullName: localUser.full_name,
    email: localUser.email,
    mode: 'local',
  };
  persistSessionUser(sessionUser);
  return sessionUser;
}

/**
 * Authenticates an existing user against Supabase (`app_users`) or local fallback.
 */
export async function loginUser({ username, password }) {
  const cleanUsername = (username || '').trim().toLowerCase();
  if (!cleanUsername || !password) {
    throw new Error('Please enter both username and password.');
  }

  const passwordHash = await hashPassword(password);
  const { configured } = getSupabaseConfig();

  if (configured) {
    const rows = await supabaseFetch(
      `app_users?username=eq.${encodeURIComponent(cleanUsername)}&select=*`
    );

    if (!Array.isArray(rows) || rows.length === 0) {
      throw new Error('No account found with that username.');
    }

    const userRow = rows[0];
    if (userRow.password_hash !== passwordHash) {
      throw new Error('Incorrect password. Please try again.');
    }

    const sessionUser = {
      id: userRow.id,
      username: userRow.username,
      fullName: userRow.full_name || userRow.username,
      email: userRow.email || '',
      mode: 'supabase',
    };
    persistSessionUser(sessionUser);
    return sessionUser;
  }

  const users = loadLocalUsers();
  const matched = users.find((u) => u.username === cleanUsername);
  if (!matched) {
    throw new Error('No local account found with that username.');
  }
  if (matched.password_hash !== passwordHash) {
    throw new Error('Incorrect password. Please try again.');
  }

  const sessionUser = {
    id: matched.id,
    username: matched.username,
    fullName: matched.full_name || matched.username,
    email: matched.email || '',
    mode: 'local',
  };
  persistSessionUser(sessionUser);
  return sessionUser;
}

/**
 * Maps a Supabase `resume_analyses` row back into ResumeIQ's frontend record shape.
 */
function mapDbRowToAnalysis(row) {
  return {
    id: row.id,
    userId: row.user_id,
    username: row.username,
    jobTitle: row.job_title,
    company: row.company || '',
    fileName: row.file_name || 'Uploaded Resume',
    matchScore: row.match_score,
    matchLabel: row.match_label,
    matchTier: row.match_tier,
    matchSummary: row.match_summary || '',
    hasRequiredSkills: (row.required_skill_count || 0) > 0,
    requiredSkillCount: row.required_skill_count || 0,
    matchedSkills: Array.isArray(row.matched_skills) ? row.matched_skills : [],
    missingSkills: Array.isArray(row.missing_skills) ? row.missing_skills : [],
    preferredMatchedSkills: Array.isArray(row.preferred_matched_skills)
      ? row.preferred_matched_skills
      : [],
    preferredMissingSkills: Array.isArray(row.preferred_missing_skills)
      ? row.preferred_missing_skills
      : [],
    additionalSkills: Array.isArray(row.additional_skills)
      ? row.additional_skills
      : [],
    strengths: Array.isArray(row.strengths) ? row.strengths : [],
    recommendations: Array.isArray(row.recommendations)
      ? row.recommendations
      : [],
    wordCount: row.word_count || 0,
    analyzedAt: row.analyzed_at,
    disclaimer:
      'Keyword-based estimate generated locally in your browser and saved to your account history.',
  };
}

export async function fetchUserAnalysesFromDb(userId) {
  const { configured } = getSupabaseConfig();
  if (!configured || !userId) return [];

  const rows = await supabaseFetch(
    `resume_analyses?user_id=eq.${encodeURIComponent(
      userId
    )}&order=analyzed_at.desc&limit=50`
  );

  return Array.isArray(rows) ? rows.map(mapDbRowToAnalysis) : [];
}

export async function saveAnalysisToDb(record, user) {
  const { configured } = getSupabaseConfig();
  if (!configured || !user || !user.id || user.mode !== 'supabase') {
    return false;
  }

  await supabaseFetch('resume_analyses', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates' },
    body: JSON.stringify({
      id: record.id,
      user_id: user.id,
      username: user.username,
      job_title: record.jobTitle,
      company: record.company || '',
      file_name: record.fileName || 'Uploaded Resume',
      match_score: record.matchScore,
      match_label: record.matchLabel,
      match_tier: record.matchTier,
      match_summary: record.matchSummary || '',
      required_skill_count: record.requiredSkillCount || 0,
      matched_skills: record.matchedSkills || [],
      missing_skills: record.missingSkills || [],
      preferred_matched_skills: record.preferredMatchedSkills || [],
      preferred_missing_skills: record.preferredMissingSkills || [],
      additional_skills: record.additionalSkills || [],
      strengths: record.strengths || [],
      recommendations: record.recommendations || [],
      word_count: record.wordCount || 0,
      analyzed_at: record.analyzedAt,
    }),
  });

  return true;
}

export async function deleteAnalysisFromDb(id, user) {
  const { configured } = getSupabaseConfig();
  if (!configured || !user || user.mode !== 'supabase') return false;

  await supabaseFetch(
    `resume_analyses?id=eq.${encodeURIComponent(id)}&user_id=eq.${encodeURIComponent(
      user.id
    )}`,
    { method: 'DELETE' }
  );
  return true;
}

export async function clearUserAnalysesInDb(user) {
  const { configured } = getSupabaseConfig();
  if (!configured || !user || user.mode !== 'supabase') return false;

  await supabaseFetch(
    `resume_analyses?user_id=eq.${encodeURIComponent(user.id)}`,
    { method: 'DELETE' }
  );
  return true;
}
