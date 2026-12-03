/**
 * Email Report Service for ResumeIQ.
 *
 * Supports:
 * 1. EmailJS REST API directly from browser (VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID, VITE_EMAILJS_PUBLIC_KEY)
 * 2. Vercel Serverless API route (/api/send-report) when deployed with RESEND_API_KEY
 */

export function getEmailConfig() {
  const env =
    typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};

  const serviceId = (env.VITE_EMAILJS_SERVICE_ID || '').trim();
  const templateId = (env.VITE_EMAILJS_TEMPLATE_ID || '').trim();
  const publicKey = (env.VITE_EMAILJS_PUBLIC_KEY || '').trim();

  return {
    emailJsConfigured: Boolean(serviceId && templateId && publicKey),
    serviceId,
    templateId,
    publicKey,
  };
}

export function buildReportEmailBody(analysis) {
  const matched =
    analysis.matchedSkills?.map((s) => s.name).join(', ') || 'None';
  const missing =
    analysis.missingSkills?.map((s) => s.name).join(', ') || 'None';
  const recs =
    analysis.recommendations
      ?.slice(0, 4)
      .map((r, i) => `${i + 1}. ${r.title}: ${r.detail}`)
      .join('\n') || 'Keep tailoring your resume to the target role.';

  return [
    `ResumeIQ Analysis Report — ${analysis.jobTitle}${
      analysis.company ? ` (${analysis.company})` : ''
    }`,
    `Match Score: ${analysis.matchScore}% (${analysis.matchLabel})`,
    `Resume File: ${analysis.fileName}`,
    '',
    `Matched Skills (${analysis.matchedSkills?.length || 0}): ${matched}`,
    `Missing Required Skills (${analysis.missingSkills?.length || 0}): ${missing}`,
    '',
    'Top Recommendations:',
    recs,
  ].join('\n');
}

export async function sendAnalysisReportEmail({
  toEmail,
  recipientName,
  analysis,
}) {
  const cleanEmail = (toEmail || '').trim();
  if (!cleanEmail || !cleanEmail.includes('@')) {
    throw new Error('Please enter a valid recipient email address.');
  }

  const reportBody = buildReportEmailBody(analysis);
  const { emailJsConfigured, serviceId, templateId, publicKey } =
    getEmailConfig();

  // Path 1: EmailJS REST API (client-side)
  if (emailJsConfigured) {
    const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        template_params: {
          to_email: cleanEmail,
          to_name: recipientName || 'Student',
          job_title: analysis.jobTitle,
          company: analysis.company || 'Target Company',
          match_score: `${analysis.matchScore}% (${analysis.matchLabel})`,
          message: reportBody,
        },
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(errText || 'EmailJS failed to send the email.');
    }

    return {
      provider: 'EmailJS',
      delivered: true,
      message: `Report emailed to ${cleanEmail} via EmailJS.`,
    };
  }

  // Path 2: Vercel Serverless API (/api/send-report)
  const apiResponse = await fetch('/api/send-report', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      toEmail: cleanEmail,
      recipientName: recipientName || 'Student',
      subject: `ResumeIQ Report: ${analysis.jobTitle} (${analysis.matchScore}%)`,
      text: reportBody,
    }),
  });

  const payload = await apiResponse.json().catch(() => ({}));
  if (!apiResponse.ok) {
    throw new Error(
      payload.error ||
        'Email service is not configured yet. Add EmailJS keys or RESEND_API_KEY, or use your mail client.'
    );
  }

  return {
    provider: payload.provider || 'API',
    delivered: Boolean(payload.delivered),
    message:
      payload.message || `Email API request processed for ${cleanEmail}.`,
  };
}
