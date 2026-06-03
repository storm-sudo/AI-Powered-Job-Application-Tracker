import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const createResumeSchema = z.object({
  name: z.string().min(1).max(200),
  s3Key: z.string().min(1),
  s3Url: z.string().min(1),
})

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const resumes = await prisma.resume.findMany({
    where: { userId: session.user.id },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
  })

  return NextResponse.json({ data: resumes })
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const parsed = createResumeSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Validation failed' }, { status: 400 })

  // If no resumes yet, make this the default
  const count = await prisma.resume.count({ where: { userId: session.user.id } })

  const resume = await prisma.resume.create({
    data: {
      ...parsed.data,
      userId: session.user.id,
      isDefault: count === 0,
    },
  })

  return NextResponse.json({ data: resume }, { status: 201 })
}
