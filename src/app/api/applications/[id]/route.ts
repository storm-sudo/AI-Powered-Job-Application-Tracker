import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { updateApplicationSchema } from '@/schemas/application'

async function getApplicationOrFail(id: string, userId: string) {
  const app = await prisma.application.findFirst({ where: { id, userId } })
  return app
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params

  const application = await prisma.application.findFirst({
    where: { id, userId: session.user.id },
    include: {
      resume: true,
      statusHistory: { orderBy: { changedAt: 'desc' } },
      interviews: { orderBy: { scheduledAt: 'asc' } },
      reminders: { orderBy: { scheduledAt: 'asc' } },
      tags: { include: { tag: true } },
    },
  })

  if (!application) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ data: application })
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params

  const existing = await getApplicationOrFail(id, session.user.id)
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const body = await req.json()
  const parsed = updateApplicationSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Validation failed', details: parsed.error.flatten().fieldErrors }, { status: 400 })
  }

  const updated = await prisma.application.update({
    where: { id },
    data: {
      ...parsed.data,
      appliedDate: parsed.data.appliedDate ? new Date(parsed.data.appliedDate) : undefined,
      deadlineDate: parsed.data.deadlineDate ? new Date(parsed.data.deadlineDate) : undefined,
    },
  })

  return NextResponse.json({ data: updated })
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params

  const existing = await getApplicationOrFail(id, session.user.id)
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  await prisma.application.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
