import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { generateCoverLetter } from '@/lib/ai'
import { checkRateLimit } from '@/lib/rate-limit'
import { z } from 'zod'

const schema = z.object({
  applicationId: z.string().cuid(),
  resumeText: z.string().min(50),
})

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { success } = await checkRateLimit(session.user.id)
  if (!success) return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 })

  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Validation failed' }, { status: 400 })

  const application = await prisma.application.findFirst({
    where: { id: parsed.data.applicationId, userId: session.user.id },
  })
  if (!application) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const coverLetter = await generateCoverLetter(
    session.user.name ?? 'Candidate',
    application.jobTitle,
    application.companyName,
    application.jobDescription ?? '',
    parsed.data.resumeText
  )

  await prisma.application.update({
    where: { id: application.id },
    data: { coverLetterDraft: coverLetter },
  })

  await prisma.aiUsageLog.create({ data: { userId: session.user.id, feature: 'cover_letter' } })

  return NextResponse.json({ data: { coverLetter } })
}
