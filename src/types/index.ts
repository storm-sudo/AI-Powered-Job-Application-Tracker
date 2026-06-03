import type { Application, ApplicationStatus, Interview, InterviewType, LocationType, Priority, Reminder, ReminderType, Resume, StatusHistory, Tag, User, UserRole } from '@prisma/client'

// Re-export Prisma types
export type { ApplicationStatus, InterviewType, LocationType, Priority, ReminderType, UserRole }

// Extended types with relations
export type ApplicationWithRelations = Application & {
  resume?: Resume | null
  statusHistory: StatusHistory[]
  interviews: Interview[]
  reminders: Reminder[]
  tags: Array<{ tag: Tag }>
}

export type ApplicationSummary = Pick<
  Application,
  | 'id'
  | 'companyName'
  | 'jobTitle'
  | 'status'
  | 'priority'
  | 'fitScore'
  | 'appliedDate'
  | 'source'
  | 'location'
  | 'locationType'
  | 'isFavorite'
  | 'isArchived'
  | 'createdAt'
  | 'updatedAt'
>

export type UserProfile = Pick<User, 'id' | 'name' | 'email' | 'image' | 'role' | 'createdAt'>

// AI types
export interface FitBreakdown {
  technicalSkills: number
  experience: number
  keywords: number
  education: number
  overallAlignment: number
}

export interface ResumeSuggestion {
  priority: 'HIGH' | 'MEDIUM' | 'LOW'
  section: 'Skills' | 'Experience' | 'Summary' | 'Projects'
  suggestion: string
  reason: string
}

export interface AiFitAnalysis {
  fitScore: number
  fitSummary: string
  fitBreakdown: FitBreakdown
  strengths: string[]
  gaps: string[]
  resumeSuggestions: ResumeSuggestion[]
  missingKeywords: string[]
  matchedKeywords: string[]
}

export interface InterviewTopic {
  topic: string
  likelihood: 'HIGH' | 'MEDIUM' | 'LOW'
  sampleQuestion: string
}

export interface AiInterviewTopics {
  technical: InterviewTopic[]
  behavioral: InterviewTopic[]
  systemDesign: InterviewTopic[]
  companySpecific: InterviewTopic[]
  prepAdvice: string
}

export interface ResumeSectionFeedback {
  score: number
  feedback: string
  suggestions: string[]
}

export interface AiResumeFeedback {
  overallScore: number
  sections: {
    summary: ResumeSectionFeedback
    experience: ResumeSectionFeedback
    skills: ResumeSectionFeedback
    projects: ResumeSectionFeedback
  }
  quickWins: string[]
  atsScore: number
  atsTips: string[]
}

// Dashboard types
export interface DashboardStats {
  totalApplications: number
  activeApplications: number
  avgFitScore: number | null
  upcomingInterviews: number
  totalLastWeek: number
  activeLastWeek: number
}

export interface ApplicationsByStatus {
  status: ApplicationStatus
  count: number
}

export interface ApplicationOverTime {
  date: string
  count: number
}

export interface FitScoreDistribution {
  range: string
  count: number
}

// Filter types
export interface ApplicationFilters {
  status?: ApplicationStatus[]
  priority?: Priority[]
  source?: string
  search?: string
  isArchived?: boolean
  isFavorite?: boolean
  dateFrom?: string
  dateTo?: string
  fitScoreMin?: number
  fitScoreMax?: number
}

export type SortField = 'createdAt' | 'appliedDate' | 'companyName' | 'jobTitle' | 'fitScore' | 'status'
export type SortOrder = 'asc' | 'desc'

export interface PaginationMeta {
  page: number
  pageSize: number
  total: number
  totalPages: number
}

export interface PaginatedResponse<T> {
  data: T[]
  meta: PaginationMeta
}

// Status display config
export const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; dot: string }> = {
  SAVED:     { label: 'Saved',     color: 'text-gray-400',   bg: 'bg-gray-400/10',   dot: '#6B7280' },
  APPLIED:   { label: 'Applied',   color: 'text-blue-400',   bg: 'bg-blue-400/10',   dot: '#3B82F6' },
  SCREENING: { label: 'Screening', color: 'text-yellow-400', bg: 'bg-yellow-400/10', dot: '#F59E0B' },
  INTERVIEW: { label: 'Interview', color: 'text-orange-400', bg: 'bg-orange-400/10', dot: '#F97316' },
  OFFER:     { label: 'Offer',     color: 'text-green-400',  bg: 'bg-green-400/10',  dot: '#10B981' },
  ACCEPTED:  { label: 'Accepted',  color: 'text-emerald-400',bg: 'bg-emerald-400/10',dot: '#059669' },
  REJECTED:  { label: 'Rejected',  color: 'text-red-400',    bg: 'bg-red-400/10',    dot: '#EF4444' },
  WITHDRAWN: { label: 'Withdrawn', color: 'text-slate-400',  bg: 'bg-slate-400/10',  dot: '#94A3B8' },
  GHOSTED:   { label: 'Ghosted',   color: 'text-purple-400', bg: 'bg-purple-400/10', dot: '#8B5CF6' },
}

export const PRIORITY_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  LOW:    { label: 'Low',    color: 'text-gray-400',   bg: 'bg-gray-400/10'   },
  MEDIUM: { label: 'Medium', color: 'text-blue-400',   bg: 'bg-blue-400/10'   },
  HIGH:   { label: 'High',   color: 'text-orange-400', bg: 'bg-orange-400/10' },
  DREAM:  { label: 'Dream',  color: 'text-amber-400',  bg: 'bg-amber-400/10'  },
}

export function getFitScoreColor(score: number): string {
  if (score >= 85) return '#059669'
  if (score >= 70) return '#10B981'
  if (score >= 41) return '#F59E0B'
  return '#EF4444'
}

export function getFitScoreLabel(score: number): string {
  if (score >= 85) return 'Excellent'
  if (score >= 70) return 'Good'
  if (score >= 41) return 'Fair'
  return 'Low'
}
