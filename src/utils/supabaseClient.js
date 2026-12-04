/**
 * Supabase client for ResumeIQ: authentication (Supabase Auth / GoTrue) and
 * database persistence (PostgREST), using plain fetch (no extra dependency).
 *
 * Security model:
 *  - Accounts live in Supabase Auth (bcrypt-hashed server side). The browser
 *    never sees or compares password hashes.
 *  - Every database request is sent with the signed-in user's JWT, and
 *    Row Level Security (see supabase/schema.sql) restricts rows to
 *    auth.uid() = user_id, so a user cannot read or modify someone else's data.
 *  - Credentials come from Vite env vars (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY)
 *    or an optional runtime override stored in LocalStorage (demo setup).
 *  - When Supabase is not configured, a local-only browser account store is used.
 */

const DB_CONFIG_KEY = 'resumeiq_supabase_config_v1';
const LOCAL_USERS_KEY = 'resumeiq_local_users_v1';
const SESSION_USER_KEY = 'resumeiq_active_user_v1';

export function getSupabaseConfig() {
  const envUrl =
    typeof import.meta !== 'undefined' && import.meta.env
      ? import.meta.env.VITE_SUPABASE_URL || ''
      : '';
  const envKey =
    typeof import.meta !== 'undefined' && import.meta.env
      ? import.meta.env.VITE_SUPABASE_ANON_KEY || ''
      : '';

  let stored = { url: '', anonKey: '' };
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(DB_CONFIG_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          stored = {
            url: typeof parsed.url === 'string' ? parsed.url : '',
            anonKey: typeof parsed.anonKey === 'string' ? parsed.anonKey : '',
          };
        }
      }
    }
  } catch {
    // Ignore storage read issues
  }

  const url = (envUrl || stored.url || '').trim().replace(/\/+$/, '');
  const anonKey = (envKey || stored.anonKey || '').trim();

  return {
    url,
    anonKey,
    configured: Boolean(url && anonKey),
    source: envUrl && envKey ? 'env' : stored.url && stored.anonKey ? 'local' : 'none',
  };
}

export function saveSupabaseConfigOverride(url, anonKey) {
  try {
    const clean = {
      url: (url || '').trim().replace(/\/+$/, ''),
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


// ---------------------------------------------------------------------------
// Local-only password hashing (used ONLY for the offline "local mode" accounts)
// ---------------------------------------------------------------------------

const PBKDF2_ITERATIONS = 150000;

function bytesToHex(bytes) {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex) {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

/**
 * Legacy unsalted SHA-256 hash. Kept for backward compatibility with local
 * accounts created by older versions (they are upgraded on next login).
 */
export async function hashPassword(password) {
  const data = new TextEncoder().encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return bytesToHex(new Uint8Array(hashBuffer));
}

/**
 * Salted PBKDF2-SHA256 hash for local-mode accounts.
 * Returns { hash, salt, iterations } with hex strings.
 */
export async function hashPasswordPbkdf2(
  password,
  saltHex = bytesToHex(crypto.getRandomValues(new Uint8Array(16))),
  iterations = PBKDF2_ITERATIONS
) {
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: hexToBytes(saltHex), iterations },
    keyMaterial,
    256
  );
  return { hash: bytesToHex(new Uint8Array(bits)), salt: saltHex, iterations };
}

// ---------------------------------------------------------------------------
// Session storage
// ---------------------------------------------------------------------------

export function loadSavedSessionUser() {
  try {
    const raw = window.localStorage.getItem(SESSION_USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.username) return null;
    // Sessions from the old custom-login system have no tokens: force re-login.
    if (parsed.mode === 'supabase' && !parsed.refreshToken) return null;
    return parsed;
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

function makeError(message, code) {
  const err = new Error(message);
  if (code) err.code = code;
  return err;
}

// ---------------------------------------------------------------------------
// Supabase Auth (GoTrue REST API)
// ---------------------------------------------------------------------------

function authErrorMessage(data, status) {
  const raw =
    (data && (data.msg || data.error_description || data.message || data.error)) ||
    '';
  const code = (data && (data.error_code || data.code)) || '';
  const text = String(raw);

  if (code === 'invalid_credentials' || /invalid login credentials/i.test(text)) {
    return 'Incorrect email or password. Please try again.';
  }
  if (code === 'email_not_confirmed' || /email not confirmed/i.test(text)) {
    return 'Please confirm your email address (check your inbox), then log in.';
  }
  if (code === 'user_already_exists' || /already registered/i.test(text)) {
    return 'An account with that email already exists. Try logging in instead.';
  }
  if (code === 'weak_password' || /password should be/i.test(text)) {
    return text || 'That password is too weak. Please choose a stronger one.';
  }
  if (code === 'over_email_send_rate_limit' || status === 429) {
    return 'Too many attempts. Please wait a minute and try again.';
  }
  return text || `Authentication request failed (${status}).`;
}

async function authFetch(path, body, accessToken) {
  const { url, anonKey, configured } = getSupabaseConfig();
  if (!configured) {
    throw makeError('Supabase database is not configured.', 'NOT_CONFIGURED');
  }

  let response;
  try {
    response = await fetch(`${url}/auth/v1/${path}`, {
      method: 'POST',
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${accessToken || anonKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body || {}),
    });
  } catch {
    throw makeError(
      'Could not reach Supabase. Check your internet connection and project URL.',
      'NETWORK'
    );
  }

  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw makeError(authErrorMessage(data, response.status), 'AUTH_FAILED');
  }
  return data;
}

/**
 * Converts a GoTrue session response into ResumeIQ's session user shape.
 */
function buildSupabaseSessionUser(data, fallback = {}) {
  const authUser = data.user || {};
  const meta = authUser.user_metadata || {};
  const email = authUser.email || fallback.email || '';
  const nowSec = Math.floor(Date.now() / 1000);

  return {
    id: authUser.id,
    username: meta.username || fallback.username || email.split('@')[0] || 'user',
    fullName: meta.full_name || fallback.fullName || meta.username || email,
    email,
    mode: 'supabase',
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt: data.expires_at || nowSec + (Number(data.expires_in) || 3600),
  };
}

let refreshInFlight = null;

/**
 * Returns a valid access token for the signed-in Supabase user, refreshing it
 * when it is about to expire. Throws code SESSION_EXPIRED when the session can
 * no longer be refreshed (the app should then send the user to the login screen).
 */
export async function getValidAccessToken() {
  const session = loadSavedSessionUser();
  if (!session || session.mode !== 'supabase' || !session.accessToken) {
    return null;
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (session.expiresAt && session.expiresAt - nowSec > 60) {
    return session.accessToken;
  }

  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      try {
        const data = await authFetch('token?grant_type=refresh_token', {
          refresh_token: session.refreshToken,
        });
        const refreshed = buildSupabaseSessionUser(data, session);
        persistSessionUser(refreshed);
        return refreshed.accessToken;
      } catch (err) {
        if (err.code === 'NETWORK') throw err;
        persistSessionUser(null);
        throw makeError(
          'Your session expired. Please log in again.',
          'SESSION_EXPIRED'
        );
      } finally {
        refreshInFlight = null;
      }
    })();
  }
  return refreshInFlight;
}

async function supabaseFetch(path, options = {}) {
  const { url, anonKey, configured } = getSupabaseConfig();
  if (!configured) {
    throw makeError('Supabase database is not configured.', 'NOT_CONFIGURED');
  }

  // Use the signed-in user's JWT so Row Level Security applies to every request.
  const token = (await getValidAccessToken()) || anonKey;

  let response;
  try {
    response = await fetch(`${url}/rest/v1/${path}`, {
      ...options,
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });
  } catch {
    throw makeError(
      'Could not reach the database. Check your internet connection.',
      'NETWORK'
    );
  }

  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!response.ok) {
    if (response.status === 401) {
      throw makeError('Your session expired. Please log in again.', 'SESSION_EXPIRED');
    }
    const message =
      (data && (data.message || data.hint || data.error_description)) ||
      `Database request failed (${response.status}).`;
    throw makeError(message, 'DB_ERROR');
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

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Registers a new account.
 *  - Supabase configured: creates the user in Supabase Auth. Returns the session
 *    user, or { needsConfirmation: true, email } if the project requires email
 *    confirmation first.
 *  - Otherwise: creates a local-only demo account in this browser.
 */
export async function registerUser({ username, password, fullName, email }) {
  const cleanUsername = (username || '').trim().toLowerCase();
  const cleanFullName = (fullName || '').trim() || cleanUsername;
  const cleanEmail = (email || '').trim().toLowerCase();
  const { configured } = getSupabaseConfig();

  if (cleanUsername.length < 3) {
    throw new Error('Username must be at least 3 characters.');
  }

  if (configured) {
    if (!EMAIL_PATTERN.test(cleanEmail)) {
      throw new Error('Please enter a valid email address (used to log in).');
    }
    if (!password || password.length < 8) {
      throw new Error('Password must be at least 8 characters.');
    }

    const data = await authFetch('signup', {
      email: cleanEmail,
      password,
      data: { username: cleanUsername, full_name: cleanFullName },
    });

    // Email confirmation enabled in Supabase: user created but no session yet.
    if (!data || !data.access_token) {
      return { needsConfirmation: true, email: cleanEmail };
    }

    const sessionUser = buildSupabaseSessionUser(data, {
      username: cleanUsername,
      fullName: cleanFullName,
      email: cleanEmail,
    });
    persistSessionUser(sessionUser);
    return sessionUser;
  }

  if (!password || password.length < 4) {
    throw new Error('Password must be at least 4 characters.');
  }

  // Local-only demo user store (salted PBKDF2)
  const users = loadLocalUsers();
  if (users.some((u) => u.username === cleanUsername)) {
    throw new Error('That username already exists locally.');
  }

  const { hash, salt, iterations } = await hashPasswordPbkdf2(password);
  const localUser = {
    id: `local_${Date.now()}`,
    username: cleanUsername,
    password_hash: hash,
    salt,
    iterations,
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
 * Logs in.
 *  - Supabase configured: `identifier` is the account email.
 *  - Otherwise: `identifier` is the local username.
 * (`username` is accepted as an alias of `identifier` for older callers.)
 */
export async function loginUser({ identifier, username, password }) {
  const cleanId = (identifier || username || '').trim().toLowerCase();
  if (!cleanId || !password) {
    throw new Error('Please enter both your login and password.');
  }

  const { configured } = getSupabaseConfig();

  if (configured) {
    if (!EMAIL_PATTERN.test(cleanId)) {
      throw new Error('Please log in with the email address you signed up with.');
    }
    const data = await authFetch('token?grant_type=password', {
      email: cleanId,
      password,
    });
    const sessionUser = buildSupabaseSessionUser(data, { email: cleanId });
    persistSessionUser(sessionUser);
    return sessionUser;
  }

  const users = loadLocalUsers();
  const matched = users.find((u) => u.username === cleanId);
  if (!matched) {
    throw new Error('No local account found with that username.');
  }

  let passwordOk = false;
  if (matched.salt) {
    const { hash } = await hashPasswordPbkdf2(
      password,
      matched.salt,
      matched.iterations || PBKDF2_ITERATIONS
    );
    passwordOk = hash === matched.password_hash;
  } else {
    // Legacy unsalted SHA-256 account: verify, then upgrade to PBKDF2
    passwordOk = (await hashPassword(password)) === matched.password_hash;
    if (passwordOk) {
      const upgraded = await hashPasswordPbkdf2(password);
      saveLocalUsers(
        users.map((u) =>
          u.id === matched.id
            ? {
                ...u,
                password_hash: upgraded.hash,
                salt: upgraded.salt,
                iterations: upgraded.iterations,
              }
            : u
        )
      );
    }
  }

  if (!passwordOk) {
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
 * Signs the current user out: revokes the Supabase session (best effort) and
 * clears the locally stored session.
 */
export async function signOutUser() {
  const session = loadSavedSessionUser();
  persistSessionUser(null);
  if (session && session.mode === 'supabase' && session.accessToken) {
    try {
      await authFetch('logout', {}, session.accessToken);
    } catch {
      // Token may already be expired; local session is cleared regardless.
    }
  }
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

  await supabaseFetch('resume_analyses?on_conflict=id', {
    method: 'POST',
    // on_conflict=id is required for PostgREST to perform a real upsert
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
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
