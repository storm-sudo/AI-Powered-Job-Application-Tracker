import 'dotenv/config'
import { prisma } from '../src/lib/prisma'
import bcrypt from 'bcryptjs'

async function main() {
  console.log('🌱 Seeding database...')

  const hashedPassword = await bcrypt.hash('Demo1234!', 12)

  const user = await prisma.user.upsert({
    where: { email: 'demo@jobtracker.dev' },
    update: {},
    create: {
      email: 'demo@jobtracker.dev',
      name: 'Demo User',
      password: hashedPassword,
      role: 'USER',
    },
  })

  console.log('✅ Created demo user:', user.email)

  // Clear old data
  await prisma.application.deleteMany({ where: { userId: user.id } })

  const applications = [
    {
      companyName: 'Stripe',
      jobTitle: 'Senior Full Stack Engineer',
      status: 'INTERVIEW' as const,
      priority: 'DREAM' as const,
      source: 'LinkedIn',
      location: 'Remote',
      locationType: 'REMOTE' as const,
      salaryMin: 4000000,
      salaryMax: 6000000,
      currency: 'INR',
      appliedDate: new Date('2026-05-15'),
      jobDescription: 'We are looking for a Senior Full Stack Engineer to join our team. You will be working on our payment infrastructure using React, Node.js, TypeScript, and PostgreSQL. Strong experience with distributed systems and API design required.',
      fitScore: 87,
      fitSummary: 'Excellent match! Your TypeScript and React experience aligns perfectly with their stack. The PostgreSQL and API design background is a strong plus.',
      fitBreakdown: { technicalSkills: 90, experience: 85, keywords: 88, education: 80, overallAlignment: 87 },
      resumeSuggestions: [
        { priority: 'HIGH', section: 'Skills', suggestion: 'Add Stripe SDK experience if any', reason: 'Directly relevant to the role' },
        { priority: 'MEDIUM', section: 'Experience', suggestion: 'Quantify API performance improvements', reason: 'Shows measurable impact' },
      ],
      interviewTopics: {
        technical: [{ topic: 'Distributed Systems', likelihood: 'HIGH', sampleQuestion: 'How would you design a payment processing system that handles 10k TPS?' }],
        behavioral: [{ topic: 'Ownership', likelihood: 'HIGH', sampleQuestion: 'Tell me about a time you took ownership of a critical production issue.' }],
        systemDesign: [{ topic: 'Payment Infrastructure', likelihood: 'HIGH', sampleQuestion: 'Design a fault-tolerant payment processing pipeline.' }],
        companySpecific: [{ topic: 'Stripe Products', likelihood: 'MEDIUM', sampleQuestion: 'Which Stripe product do you find most interesting and why?' }],
        prepAdvice: 'Focus on distributed systems, fault tolerance, and financial data accuracy. Review Stripe\'s engineering blog.',
      },
      isFavorite: true,
    },
    {
      companyName: 'Vercel',
      jobTitle: 'Staff Software Engineer',
      status: 'APPLIED' as const,
      priority: 'HIGH' as const,
      source: 'Company Website',
      location: 'Remote',
      locationType: 'REMOTE' as const,
      salaryMin: 3500000,
      salaryMax: 5000000,
      currency: 'INR',
      appliedDate: new Date('2026-05-20'),
      jobDescription: 'Join our infrastructure team to build the future of web deployment. Experience with Next.js, edge computing, and distributed systems required.',
      fitScore: 79,
      fitSummary: 'Strong match with great Next.js experience. Edge computing background would strengthen the application.',
      fitBreakdown: { technicalSkills: 82, experience: 75, keywords: 80, education: 78, overallAlignment: 79 },
      resumeSuggestions: [],
      interviewTopics: null,
      isFavorite: false,
    },
    {
      companyName: 'Linear',
      jobTitle: 'Frontend Engineer',
      status: 'SCREENING' as const,
      priority: 'HIGH' as const,
      source: 'Referral',
      location: 'Remote',
      locationType: 'REMOTE' as const,
      salaryMin: 2800000,
      salaryMax: 4000000,
      currency: 'INR',
      appliedDate: new Date('2026-05-10'),
      jobDescription: 'Build delightful interfaces for the best project management tool. React, TypeScript, and performance optimization required.',
      fitScore: 82,
      fitSummary: 'Great fit for frontend focus. Your React and performance optimization experience aligns well.',
      fitBreakdown: { technicalSkills: 85, experience: 80, keywords: 82, education: 79, overallAlignment: 82 },
      resumeSuggestions: [],
      interviewTopics: null,
      isFavorite: true,
    },
    {
      companyName: 'Notion',
      jobTitle: 'Backend Engineer',
      status: 'REJECTED' as const,
      priority: 'MEDIUM' as const,
      source: 'LinkedIn',
      location: 'San Francisco',
      locationType: 'HYBRID' as const,
      salaryMin: 3000000,
      salaryMax: 4500000,
      currency: 'INR',
      appliedDate: new Date('2026-04-28'),
      jobDescription: 'Backend engineer to work on our data sync and collaboration infrastructure.',
      fitScore: 58,
      fitSummary: 'Moderate match. The role requires deeper real-time systems experience.',
      fitBreakdown: { technicalSkills: 60, experience: 55, keywords: 58, education: 60, overallAlignment: 58 },
      resumeSuggestions: [],
      interviewTopics: null,
      isFavorite: false,
    },
    {
      companyName: 'Figma',
      jobTitle: 'Platform Engineer',
      status: 'OFFER' as const,
      priority: 'DREAM' as const,
      source: 'Referral',
      location: 'Remote',
      locationType: 'REMOTE' as const,
      salaryMin: 5000000,
      salaryMax: 7000000,
      currency: 'INR',
      appliedDate: new Date('2026-04-15'),
      offerDate: new Date('2026-05-28'),
      jobDescription: 'Join the platform team to build the infrastructure powering Figma\'s design tools at scale.',
      fitScore: 91,
      fitSummary: 'Excellent match! Strong platform engineering background aligns perfectly.',
      fitBreakdown: { technicalSkills: 93, experience: 90, keywords: 91, education: 88, overallAlignment: 91 },
      resumeSuggestions: [],
      interviewTopics: null,
      isFavorite: true,
    },
    {
      companyName: 'Supabase',
      jobTitle: 'Full Stack Engineer',
      status: 'SAVED' as const,
      priority: 'MEDIUM' as const,
      source: 'LinkedIn',
      location: 'Remote',
      locationType: 'REMOTE' as const,
      jobDescription: 'Build the open-source Firebase alternative. PostgreSQL, Next.js, and Go experience preferred.',
      fitScore: null,
      fitSummary: null,
      fitBreakdown: null,
      resumeSuggestions: null,
      interviewTopics: null,
      isFavorite: false,
    },
    {
      companyName: 'PlanetScale',
      jobTitle: 'Software Engineer',
      status: 'GHOSTED' as const,
      priority: 'LOW' as const,
      source: 'Indeed',
      location: 'Remote',
      locationType: 'REMOTE' as const,
      appliedDate: new Date('2026-03-20'),
      jobDescription: 'Database platform engineer.',
      fitScore: 63,
      fitSummary: 'Good technical match but limited database internals experience.',
      fitBreakdown: { technicalSkills: 65, experience: 60, keywords: 63, education: 65, overallAlignment: 63 },
      resumeSuggestions: [],
      interviewTopics: null,
      isFavorite: false,
    },
    {
      companyName: 'Railway',
      jobTitle: 'Product Engineer',
      status: 'SAVED' as const,
      priority: 'MEDIUM' as const,
      source: 'LinkedIn',
      location: 'Remote',
      locationType: 'REMOTE' as const,
      jobDescription: 'Build Railway\'s deployment platform. TypeScript, Docker, and Kubernetes experience needed.',
      fitScore: null,
      fitSummary: null,
      fitBreakdown: null,
      resumeSuggestions: null,
      interviewTopics: null,
      isFavorite: false,
    },
  ]

  for (const app of applications) {
    const created = await prisma.application.create({
      data: {
        ...app,
        userId: user.id,
        aiAnalyzedAt: app.fitScore ? new Date() : null,
        fitBreakdown: app.fitBreakdown ?? undefined,
        resumeSuggestions: app.resumeSuggestions ?? undefined,
        interviewTopics: app.interviewTopics ?? undefined,
      },
    })

    // Status history for non-SAVED apps
    if (app.status !== 'SAVED') {
      await prisma.statusHistory.create({
        data: {
          applicationId: created.id,
          fromStatus: 'SAVED',
          toStatus: app.status,
          changedAt: app.appliedDate ?? new Date(),
        },
      })
    }
  }

  console.log(`✅ Created ${applications.length} sample applications`)

  // Reminders
  const stripeApp = await prisma.application.findFirst({ where: { userId: user.id, companyName: 'Stripe' } })
  if (stripeApp) {
    await prisma.reminder.createMany({
      data: [
        {
          userId: user.id,
          applicationId: stripeApp.id,
          title: 'Follow up with Stripe recruiter',
          message: 'Send a polite follow-up email to check on interview status',
          scheduledAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
          type: 'FOLLOW_UP',
        },
        {
          userId: user.id,
          applicationId: stripeApp.id,
          title: 'Prep for system design round',
          message: 'Review distributed systems patterns and Stripe engineering blog',
          scheduledAt: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
          type: 'INTERVIEW_PREP',
        },
      ],
    })
  }

  console.log('✅ Created reminders')
  console.log('\n🎉 Seed complete! Demo credentials:')
  console.log('   Email: demo@jobtracker.dev')
  console.log('   Password: Demo1234!')
}

main()
  .catch(e => { console.error('Seed failed:', e); process.exit(1) })
  .finally(() => prisma.$disconnect())
