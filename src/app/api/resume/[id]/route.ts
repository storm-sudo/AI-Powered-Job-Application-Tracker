import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { deleteS3Object } from '@/lib/s3'
import { z } from 'zod'

const patchSchema = z.object({ isDefault: z.boolean() })

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params

  const body = await req.json()
  const parsed = patchSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Validation failed' }, { status: 400 })

  const resume = await prisma.resume.findFirst({ where: { id, userId: session.user.id } })
  if (!resume) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  if (parsed.data.isDefault) {
    // Clear all defaults first, then set this one
    await prisma.$transaction([
      prisma.resume.updateMany({ where: { userId: session.user.id }, data: { isDefault: false } }),
      prisma.resume.update({ where: { id }, data: { isDefault: true } }),
    ])
  }

  return NextResponse.json({ success: true })
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params

  const resume = await prisma.resume.findFirst({ where: { id, userId: session.user.id } })
  if (!resume) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  try {
    await deleteS3Object(resume.s3Key)
  } catch {
    // S3 delete failure is non-fatal
  }

  await prisma.resume.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
