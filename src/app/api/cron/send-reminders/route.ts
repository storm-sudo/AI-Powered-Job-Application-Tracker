import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendFollowUpReminder, sendInterviewPrepReminder, sendDeadlineReminder } from '@/lib/resend'
import { formatDate } from '@/lib/utils'

export async function POST(req: NextRequest) {
  const secret = req.headers.get('x-cron-secret')
  if (secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const now = new Date()
  const dueReminders = await prisma.reminder.findMany({
    where: { isSent: false, scheduledAt: { lte: now } },
    include: {
      user: { select: { email: true, name: true } },
      application: { select: { companyName: true, jobTitle: true, appliedDate: true } },
    },
    take: 100,
  })

  let sent = 0
  let failed = 0

  for (const reminder of dueReminders) {
    try {
      const appUrl = `${process.env.NEXT_PUBLIC_APP_URL}/applications/${reminder.applicationId}`

      if (reminder.type === 'FOLLOW_UP' && reminder.application) {
        const days = reminder.application.appliedDate
          ? Math.floor((now.getTime() - reminder.application.appliedDate.getTime()) / (1000 * 60 * 60 * 24))
          : 0
        await sendFollowUpReminder({
          to: reminder.user.email,
          companyName: reminder.application.companyName,
          jobTitle: reminder.application.jobTitle,
          appliedDate: formatDate(reminder.application.appliedDate),
          daysSince: days,
          applicationUrl: appUrl,
        })
      } else if (reminder.type === 'INTERVIEW_PREP' && reminder.application) {
        await sendInterviewPrepReminder({
          to: reminder.user.email,
          companyName: reminder.application.companyName,
          jobTitle: reminder.application.jobTitle,
          interviewDate: formatDate(reminder.scheduledAt),
          applicationUrl: appUrl,
        })
      } else if (reminder.type === 'DEADLINE' && reminder.application) {
        await sendDeadlineReminder({
          to: reminder.user.email,
          companyName: reminder.application.companyName,
          jobTitle: reminder.application.jobTitle,
          deadline: formatDate(reminder.scheduledAt),
          applicationUrl: appUrl,
        })
      }

      await prisma.reminder.update({
        where: { id: reminder.id },
        data: { isSent: true, sentAt: now },
      })
      sent++
    } catch (err) {
      console.error(`Failed to send reminder ${reminder.id}:`, err)
      failed++
    }
  }

  return NextResponse.json({ processed: dueReminders.length, sent, failed })
}
