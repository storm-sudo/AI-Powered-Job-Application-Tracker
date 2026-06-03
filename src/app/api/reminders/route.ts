import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { createReminderSchema } from '@/schemas/application'

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = req.nextUrl
  const upcoming = searchParams.get('upcoming') === 'true'

  const where = {
    userId: session.user.id,
    ...(upcoming ? { isSent: false, scheduledAt: { gte: new Date() } } : {}),
  }

  const reminders = await prisma.reminder.findMany({
    where,
    orderBy: { scheduledAt: 'asc' },
    include: { application: { select: { companyName: true, jobTitle: true } } },
  })

  return NextResponse.json({ data: reminders })
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const parsed = createReminderSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Validation failed', details: parsed.error.flatten().fieldErrors }, { status: 400 })

  const reminder = await prisma.reminder.create({
    data: {
      ...parsed.data,
      userId: session.user.id,
      scheduledAt: new Date(parsed.data.scheduledAt),
      applicationId: parsed.data.applicationId ?? null,
    },
  })

  return NextResponse.json({ data: reminder }, { status: 201 })
}
