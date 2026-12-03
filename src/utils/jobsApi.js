/**
 * Live External Jobs API integration (Remotive Public API — free, no API key required).
 * Fetches real job listings and converts HTML job descriptions into clean text.
 */

export function stripHtmlToText(html) {
  if (!html || typeof html !== 'string') return '';
  return html
    .replace(/<\/(p|div|li|h1|h2|h3|h4|br)>/gi, '\n')
    .replace(/<li>/gi, '- ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n\n')
    .trim();
}

export async function fetchLiveJobs(searchQuery = 'react') {
  const cleanQuery = (searchQuery || '').trim() || 'developer';
  const endpoint = `https://remotive.com/api/remote-jobs?search=${encodeURIComponent(
    cleanQuery
  )}&limit=6`;

  const response = await fetch(endpoint);
  if (!response.ok) {
    throw new Error(`Jobs API responded with status ${response.status}.`);
  }

  const data = await response.json();
  const jobs = Array.isArray(data?.jobs) ? data.jobs : [];

  return jobs.slice(0, 5).map((job) => ({
    id: job.id,
    title: job.title || 'Software Role',
    company: job.company_name || 'Company',
    category: job.category || '',
    location: job.candidate_required_location || 'Remote',
    url: job.url || '',
    description: stripHtmlToText(job.description || ''),
  }));
}
