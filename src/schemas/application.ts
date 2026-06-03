import { z } from 'zod'

export const createApplicationSchema = z.object({
  companyName: z.string().min(1, 'Company name is required').max(200),
  jobTitle: z.string().min(1, 'Job title is required').max(200),
  jobDescription: z.string().optional(),
  jobUrl: z.string().url('Invalid URL').optional().or(z.literal('')),
  salaryMin: z.number().int().positive().optional().nullable(),
  salaryMax: z.number().int().positive().optional().nullable(),
  currency: z.string().max(10).default('INR'),
  location: z.string().max(200).optional(),
  locationType: z.enum(['REMOTE', 'HYBRID', 'ONSITE']).default('REMOTE'),
  status: z.enum(['SAVED', 'APPLIED', 'SCREENING', 'INTERVIEW', 'OFFER', 'ACCEPTED', 'REJECTED', 'WITHDRAWN', 'GHOSTED']).default('SAVED'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'DREAM']).default('MEDIUM'),
  appliedDate: z.string().datetime().optional().nullable(),
  deadlineDate: z.string().datetime().optional().nullable(),
  source: z.string().max(100).optional(),
  contactName: z.string().max(200).optional(),
  contactEmail: z.string().email().optional().or(z.literal('')),
  contactLinkedIn: z.string().url().optional().or(z.literal('')),
  notes: z.string().optional(),
  resumeId: z.string().cuid().optional().nullable(),
  isFavorite: z.boolean().default(false),
})

export const updateApplicationSchema = createApplicationSchema.partial()

export const updateStatusSchema = z.object({
  status: z.enum(['SAVED', 'APPLIED', 'SCREENING', 'INTERVIEW', 'OFFER', 'ACCEPTED', 'REJECTED', 'WITHDRAWN', 'GHOSTED']),
  note: z.string().optional(),
})

export const applicationFiltersSchema = z.object({
  status: z.array(z.enum(['SAVED', 'APPLIED', 'SCREENING', 'INTERVIEW', 'OFFER', 'ACCEPTED', 'REJECTED', 'WITHDRAWN', 'GHOSTED'])).optional(),
  priority: z.array(z.enum(['LOW', 'MEDIUM', 'HIGH', 'DREAM'])).optional(),
  source: z.string().optional(),
  search: z.string().optional(),
  isArchived: z.boolean().optional(),
  isFavorite: z.boolean().optional(),
  page: z.number().int().positive().default(1),
  pageSize: z.number().int().positive().max(500).default(20),
  sortField: z.enum(['createdAt', 'appliedDate', 'companyName', 'jobTitle', 'fitScore', 'status']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
})

export const createReminderSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  message: z.string().optional(),
  scheduledAt: z.string().datetime(),
  applicationId: z.string().cuid().optional().nullable(),
  type: z.enum(['FOLLOW_UP', 'INTERVIEW_PREP', 'DEADLINE', 'CUSTOM']).default('FOLLOW_UP'),
})

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Invalid email address'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

export const aiAnalyzeSchema = z.object({
  applicationId: z.string().cuid(),
  resumeText: z.string().min(50, 'Resume text is too short'),
  jobDescription: z.string().min(50, 'Job description is too short'),
})

export const aiFitAnalysisResponseSchema = z.object({
  fitScore: z.number().int().min(0).max(100),
  fitSummary: z.string(),
  fitBreakdown: z.object({
    technicalSkills: z.number().min(0).max(100),
    experience: z.number().min(0).max(100),
    keywords: z.number().min(0).max(100),
    education: z.number().min(0).max(100),
    overallAlignment: z.number().min(0).max(100),
  }),
  strengths: z.array(z.string()),
  gaps: z.array(z.string()),
  resumeSuggestions: z.array(z.object({
    priority: z.enum(['HIGH', 'MEDIUM', 'LOW']),
    section: z.enum(['Skills', 'Experience', 'Summary', 'Projects']),
    suggestion: z.string(),
    reason: z.string(),
  })),
  missingKeywords: z.array(z.string()),
  matchedKeywords: z.array(z.string()),
})

export const aiInterviewTopicsResponseSchema = z.object({
  technical: z.array(z.object({
    topic: z.string(),
    likelihood: z.enum(['HIGH', 'MEDIUM', 'LOW']),
    sampleQuestion: z.string(),
  })),
  behavioral: z.array(z.object({
    topic: z.string(),
    likelihood: z.enum(['HIGH', 'MEDIUM', 'LOW']),
    sampleQuestion: z.string(),
  })),
  systemDesign: z.array(z.object({
    topic: z.string(),
    likelihood: z.enum(['HIGH', 'MEDIUM', 'LOW']),
    sampleQuestion: z.string(),
  })),
  companySpecific: z.array(z.object({
    topic: z.string(),
    likelihood: z.enum(['HIGH', 'MEDIUM', 'LOW']),
    sampleQuestion: z.string(),
  })),
  prepAdvice: z.string(),
})

export type CreateApplicationInput = z.infer<typeof createApplicationSchema>
export type UpdateApplicationInput = z.infer<typeof updateApplicationSchema>
export type UpdateStatusInput = z.infer<typeof updateStatusSchema>
export type ApplicationFiltersInput = z.infer<typeof applicationFiltersSchema>
export type CreateReminderInput = z.infer<typeof createReminderSchema>
export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type AiAnalyzeInput = z.infer<typeof aiAnalyzeSchema>
