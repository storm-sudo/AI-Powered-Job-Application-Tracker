import { Resend } from 'resend'

const apiKey = process.env.RESEND_API_KEY
const isMock = !apiKey || apiKey === 're_mock_123456789'

const resend = new Resend(apiKey || 're_mock_123456789')
const FROM = process.env.RESEND_FROM_EMAIL ?? 'reminders@jobtracker.dev'

async function mockSend(subject: string, to: string) {
  console.log(`[MOCK EMAIL] To: ${to} | Subject: ${subject}`)
  return { data: { id: `mock_email_${Date.now()}` }, error: null }
}

export async function sendFollowUpReminder({
  to,
  companyName,
  jobTitle,
  appliedDate,
  daysSince,
  applicationUrl,
}: {
  to: string
  companyName: string
  jobTitle: string
  appliedDate: string
  daysSince: number
  applicationUrl: string
}) {
  if (isMock) {
    return mockSend(`⏰ Time to follow up — ${companyName}`, to)
  }
  return resend.emails.send({
    from: FROM,
    to,
    subject: `⏰ Time to follow up — ${companyName}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #6366f1;">Time to Follow Up</h2>
        <p>You applied to <strong>${jobTitle}</strong> at <strong>${companyName}</strong> on ${appliedDate}.</p>
        <p>It's been <strong>${daysSince} days</strong> with no response. Consider sending a polite follow-up email.</p>
        <a href="${applicationUrl}" style="display:inline-block;padding:12px 24px;background:#6366f1;color:white;border-radius:8px;text-decoration:none;margin-top:16px;">View Application</a>
        <hr style="margin: 24px 0; border: none; border-top: 1px solid #e5e7eb;" />
        <p style="font-size:12px;color:#6b7280;">You received this because you set up a follow-up reminder in Job Application Tracker.</p>
      </div>
    `,
  })
}

export async function sendInterviewPrepReminder({
  to,
  companyName,
  jobTitle,
  interviewDate,
  applicationUrl,
}: {
  to: string
  companyName: string
  jobTitle: string
  interviewDate: string
  applicationUrl: string
}) {
  if (isMock) {
    return mockSend(`🎯 Interview tomorrow — ${companyName} | ${jobTitle}`, to)
  }
  return resend.emails.send({
    from: FROM,
    to,
    subject: `🎯 Interview tomorrow — ${companyName} | ${jobTitle}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #6366f1;">Interview Prep Reminder</h2>
        <p>Your interview at <strong>${companyName}</strong> for <strong>${jobTitle}</strong> is scheduled for ${interviewDate}.</p>
        <p>Review your AI-generated interview topics to prepare effectively.</p>
        <a href="${applicationUrl}" style="display:inline-block;padding:12px 24px;background:#6366f1;color:white;border-radius:8px;text-decoration:none;margin-top:16px;">View Interview Topics</a>
      </div>
    `,
  })
}

export async function sendDeadlineReminder({
  to,
  companyName,
  jobTitle,
  deadline,
  applicationUrl,
}: {
  to: string
  companyName: string
  jobTitle: string
  deadline: string
  applicationUrl: string
}) {
  if (isMock) {
    return mockSend(`🚨 Application deadline tomorrow — ${jobTitle} at ${companyName}`, to)
  }
  return resend.emails.send({
    from: FROM,
    to,
    subject: `🚨 Application deadline tomorrow — ${jobTitle} at ${companyName}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #ef4444;">Deadline Alert</h2>
        <p>The application deadline for <strong>${jobTitle}</strong> at <strong>${companyName}</strong> is <strong>${deadline}</strong>.</p>
        <a href="${applicationUrl}" style="display:inline-block;padding:12px 24px;background:#6366f1;color:white;border-radius:8px;text-decoration:none;margin-top:16px;">View Application</a>
      </div>
    `,
  })
}
