import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const userId = session.user.id
  const now = new Date()
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

  const [total, active, totalLastWeek, activeLastWeek, fitScores, upcomingInterviews] = await Promise.all([
    prisma.application.count({ where: { userId, isArchived: false } }),
    prisma.application.count({ where: { userId, isArchived: false, status: { notIn: ['REJECTED', 'WITHDRAWN', 'GHOSTED', 'ACCEPTED'] } } }),
    prisma.application.count({ where: { userId, isArchived: false, createdAt: { gte: weekAgo } } }),
    prisma.application.count({ where: { userId, isArchived: false, status: { notIn: ['REJECTED', 'WITHDRAWN', 'GHOSTED', 'ACCEPTED'] }, createdAt: { gte: weekAgo } } }),
    prisma.application.findMany({ where: { userId, fitScore: { not: null } }, select: { fitScore: true } }),
    prisma.interview.count({ where: { application: { userId }, scheduledAt: { gte: now } } }),
  ])

  const avgFitScore = fitScores.length > 0
    ? Math.round(fitScores.reduce((sum: number, a: { fitScore: number | null }) => sum + (a.fitScore ?? 0), 0) / fitScores.length)
    : null

  return NextResponse.json({
    data: { totalApplications: total, activeApplications: active, avgFitScore, upcomingInterviews, totalLastWeek, activeLastWeek }
  })
}
