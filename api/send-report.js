/**
 * Vercel Serverless API Route: POST /api/send-report
 * Sends a ResumeIQ analysis summary email using Resend API when RESEND_API_KEY
 * is configured in Vercel Environment Variables.
 */

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const { toEmail, recipientName, subject, text } = req.body || {};

  if (!toEmail || !toEmail.includes('@') || !text) {
    return res
      .status(400)
      .json({ error: 'Valid toEmail and report text are required.' });
  }

  const resendKey = process.env.RESEND_API_KEY;
  const fromEmail =
    process.env.RESEND_FROM_EMAIL || 'ResumeIQ <onboarding@resend.dev>';

  if (!resendKey) {
    return res.status(503).json({
      error:
        'No email provider key configured (set RESEND_API_KEY in Vercel or VITE_EMAILJS_* in .env).',
    });
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        subject: subject || 'Your ResumeIQ Analysis Report',
        text: `Hi ${recipientName || 'Student'},\n\n${text}`,
      }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return res.status(response.status).json({
        error: data.message || 'Resend API failed to deliver email.',
      });
    }

    return res.status(200).json({
      delivered: true,
      provider: 'Resend API',
      id: data.id,
      message: `Report emailed to ${toEmail} via Resend API.`,
    });
  } catch {
    return res.status(500).json({
      error: 'Unexpected server error while sending email.',
    });
  }
}
