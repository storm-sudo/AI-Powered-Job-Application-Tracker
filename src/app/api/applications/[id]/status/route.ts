import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { updateStatusSchema } from '@/schemas/application'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params

  const application = await prisma.application.findFirst({ where: { id, userId: session.user.id } })
  if (!application) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const body = await req.json()
  const parsed = updateStatusSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Validation failed' }, { status: 400 })
  }

  const [updated] = await prisma.$transaction([
    prisma.application.update({
      where: { id },
      data: { status: parsed.data.status },
    }),
    prisma.statusHistory.create({
      data: {
        applicationId: id,
        fromStatus: application.status,
        toStatus: parsed.data.status,
        note: parsed.data.note,
      },
    }),
  ])

  return NextResponse.json({ data: updated })
}
