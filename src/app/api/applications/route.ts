import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { createApplicationSchema, applicationFiltersSchema } from '@/schemas/application'

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = req.nextUrl
  const rawFilters = {
    search: searchParams.get('search') ?? undefined,
    status: searchParams.getAll('status').length ? searchParams.getAll('status') : undefined,
    priority: searchParams.getAll('priority').length ? searchParams.getAll('priority') : undefined,
    source: searchParams.get('source') ?? undefined,
    isArchived: searchParams.get('isArchived') === 'true' ? true : searchParams.get('isArchived') === 'false' ? false : undefined,
    isFavorite: searchParams.get('isFavorite') === 'true' ? true : undefined,
    page: Number(searchParams.get('page') ?? 1),
    pageSize: Number(searchParams.get('pageSize') ?? 20),
    sortField: (searchParams.get('sortField') ?? 'createdAt') as 'createdAt',
    sortOrder: (searchParams.get('sortOrder') ?? 'desc') as 'desc',
  }
  
  let filters
  try {
    filters = applicationFiltersSchema.parse(rawFilters)
  } catch (err: any) {
    return NextResponse.json({ error: 'Invalid parameters', details: err.errors }, { status: 400 })
  }

  const where = {
    userId: session.user.id,
    ...(filters.isArchived !== undefined ? { isArchived: filters.isArchived } : { isArchived: false }),
    ...(filters.isFavorite ? { isFavorite: true } : {}),
    ...(filters.status?.length ? { status: { in: filters.status as ('SAVED' | 'APPLIED' | 'SCREENING' | 'INTERVIEW' | 'OFFER' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN' | 'GHOSTED')[] } } : {}),
    ...(filters.priority?.length ? { priority: { in: filters.priority as ('LOW' | 'MEDIUM' | 'HIGH' | 'DREAM')[] } } : {}),
    ...(filters.source ? { source: filters.source } : {}),
    ...(filters.search ? {
      OR: [
        { companyName: { contains: filters.search, mode: 'insensitive' as const } },
        { jobTitle: { contains: filters.search, mode: 'insensitive' as const } },
      ],
    } : {}),
  }

  const [total, data] = await Promise.all([
    prisma.application.count({ where }),
    prisma.application.findMany({
      where,
      orderBy: { [filters.sortField]: filters.sortOrder },
      skip: (filters.page - 1) * filters.pageSize,
      take: filters.pageSize,
      select: {
        id: true, companyName: true, jobTitle: true, status: true, priority: true,
        fitScore: true, appliedDate: true, source: true, location: true, locationType: true,
        isFavorite: true, isArchived: true, createdAt: true, updatedAt: true,
        currency: true, salaryMin: true, salaryMax: true,
      },
    }),
  ])

  return NextResponse.json({
    data,
    meta: {
      page: filters.page,
      pageSize: filters.pageSize,
      total,
      totalPages: Math.ceil(total / filters.pageSize),
    },
  })
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const parsed = createApplicationSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed', details: parsed.error.flatten().fieldErrors }, { status: 400 })
    }

    const application = await prisma.application.create({
      data: {
        ...parsed.data,
        userId: session.user.id,
        appliedDate: parsed.data.appliedDate ? new Date(parsed.data.appliedDate) : null,
        deadlineDate: parsed.data.deadlineDate ? new Date(parsed.data.deadlineDate) : null,
        jobUrl: parsed.data.jobUrl || null,
        contactEmail: parsed.data.contactEmail || null,
        contactLinkedIn: parsed.data.contactLinkedIn || null,
      },
    })

    return NextResponse.json({ data: application }, { status: 201 })
  } catch (err) {
    console.error('Create application error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
