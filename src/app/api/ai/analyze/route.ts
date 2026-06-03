import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { analyzeFit } from '@/lib/ai'
import { checkRateLimit } from '@/lib/rate-limit'
import { aiAnalyzeSchema } from '@/schemas/application'

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { success, remaining } = await checkRateLimit(session.user.id)
  if (!success) {
    return NextResponse.json(
      { error: 'Rate limit exceeded. You can analyze 10 applications per day.' },
      { status: 429, headers: { 'X-RateLimit-Remaining': String(remaining) } }
    )
  }

  const body = await req.json()
  const parsed = aiAnalyzeSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Validation failed', details: parsed.error.flatten().fieldErrors }, { status: 400 })
  }

  const application = await prisma.application.findFirst({
    where: { id: parsed.data.applicationId, userId: session.user.id },
  })
  if (!application) return NextResponse.json({ error: 'Application not found' }, { status: 404 })

  try {
    const analysis = await analyzeFit(parsed.data.resumeText, parsed.data.jobDescription)

    const updated = await prisma.application.update({
      where: { id: parsed.data.applicationId },
      data: {
        fitScore: analysis.fitScore,
        fitSummary: analysis.fitSummary,
        fitBreakdown: analysis.fitBreakdown as any,
        resumeSuggestions: analysis.resumeSuggestions as any,
        aiAnalyzedAt: new Date(),
      },
    })

    await prisma.aiUsageLog.create({
      data: {
        userId: session.user.id,
        feature: 'fit_analysis',
      },
    })

    return NextResponse.json({ data: { analysis, application: updated } })
  } catch (err) {
    console.error('AI analyze error:', err)
    return NextResponse.json({ error: 'AI analysis failed. Please try again.' }, { status: 500 })
  }
}
