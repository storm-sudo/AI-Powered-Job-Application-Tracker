import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { generateUploadPresignedPost, generateResumeKey } from '@/lib/s3'
import { z } from 'zod'

const schema = z.object({
  filename: z.string().min(1).max(255),
  contentType: z.literal('application/pdf'),
})

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Only PDF files are allowed' }, { status: 400 })

  const key = generateResumeKey(session.user.id, parsed.data.filename)
  const { url, fields } = await generateUploadPresignedPost(key, parsed.data.contentType)

  return NextResponse.json({ data: { url, fields, key } })
}
