'use client'

import { useState, useEffect, useRef, use } from 'react'
import { useRouter } from 'next/navigation'
import { animate } from 'animejs'
import {
  Briefcase,
  Building2,
  Calendar,
  DollarSign,
  FileText,
  Link as LinkIcon,
  MapPin,
  MessageSquare,
  Sparkles,
  Star,
  Trash2,
  Users,
  ChevronRight,
  TrendingUp,
  BrainCircuit,
  CheckCircle,
  Plus,
  Send,
  AlertTriangle,
  History,
  FileDown
} from 'lucide-react'
import { TopNav } from '@/components/layout/TopNav'
import { StatusBadge } from '@/components/applications/StatusBadge'
import { FitScoreRing } from '@/components/applications/FitScoreRing'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { PageHeader } from '@/components/shared/PageHeader'
import { formatDate, formatCurrency, formatSalaryRange, formatRelativeDate } from '@/lib/utils'
import { toast } from 'sonner'
import type { ApplicationWithRelations, AiFitAnalysis, AiInterviewTopics } from '@/types'

export default function ApplicationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const { id } = use(params)

  const [app, setApp] = useState<ApplicationWithRelations | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'details' | 'timeline' | 'interviews' | 'notes'>('details')
  const [analyzing, setAnalyzing] = useState(false)
  const [generatingLetter, setGeneratingLetter] = useState(false)
  const [generatingQuestions, setGeneratingQuestions] = useState(false)
  const [resumes, setResumes] = useState<any[]>([])
  const [selectedResumeId, setSelectedResumeId] = useState<string>('')

  // Interview state
  const [showInterviewModal, setShowInterviewModal] = useState(false)
  const [newInterview, setNewInterview] = useState({
    type: 'TECHNICAL',
    scheduledAt: '',
    duration: 60,
    location: '',
    interviewers: '',
    notes: '',
  })

  // Reminder state
  const [showReminderModal, setShowReminderModal] = useState(false)
  const [newReminder, setNewReminder] = useState({
    title: '',
    message: '',
    scheduledAt: '',
    type: 'FOLLOW_UP',
  })

  const detailsRef = useRef<HTMLDivElement>(null)
  const aiRef = useRef<HTMLDivElement>(null)

  const fetchApplication = async () => {
    try {
      const res = await fetch(`/api/applications/${id}`)
      if (!res.ok) {
        toast.error('Failed to load application')
        router.push('/applications')
        return
      }
      const data = await res.json()
      setApp(data.data)
      if (data.data.resumeId) setSelectedResumeId(data.data.resumeId)
    } catch {
      toast.error('An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const fetchResumes = async () => {
    try {
      const res = await fetch('/api/resume')
      if (res.ok) {
        const data = await res.json()
        setResumes(data.data ?? [])
      }
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    fetchApplication()
    fetchResumes()
  }, [id])

  useEffect(() => {
    if (!loading && app) {
      animate([detailsRef.current, aiRef.current], {
        opacity: [0, 1],
        translateY: [15, 0],
        duration: 400,
        delay: (el: any, i: number) => i * 100,
        ease: 'outQuad',
      })
    }
  }, [loading, app])

  async function handleToggleFavorite() {
    if (!app) return
    const updatedFav = !app.isFavorite
    try {
      const res = await fetch(`/api/applications/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isFavorite: updatedFav }),
      })
      if (res.ok) {
        setApp(prev => prev ? { ...prev, isFavorite: updatedFav } : null)
        toast.success(updatedFav ? 'Added to favorites' : 'Removed from favorites')
      }
    } catch {
      toast.error('Failed to update')
    }
  }

  async function handleStatusChange(status: string) {
    if (!app) return
    try {
      const res = await fetch(`/api/applications/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, note: `Status changed to ${status}` }),
      })
      if (res.ok) {
        toast.success(`Status updated to ${status}`)
        fetchApplication()
      }
    } catch {
      toast.error('Failed to update status')
    }
  }

  async function handleTriggerAnalysis() {
    if (!app) return
    const selectedResume = resumes.find(r => r.id === selectedResumeId)
    if (!selectedResume || !selectedResume.parsedText) {
      toast.error('Please select a resume that contains parsed text.')
      return
    }
    if (!app.jobDescription || app.jobDescription.length < 50) {
      toast.error('Please add a detailed job description before running AI analysis.')
      return
    }

    setAnalyzing(true)
    try {
      const res = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicationId: app.id,
          resumeText: selectedResume.parsedText,
          jobDescription: app.jobDescription,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error ?? 'AI Analysis failed')
        return
      }
      toast.success('AI Analysis completed successfully!')
      fetchApplication()
    } catch {
      toast.error('AI Analysis request failed')
    } finally {
      setAnalyzing(false)
    }
  }

  async function handleGenerateCoverLetter() {
    if (!app) return
    const selectedResume = resumes.find(r => r.id === selectedResumeId)
    if (!selectedResume || !selectedResume.parsedText) {
      toast.error('Please select a resume first.')
      return
    }

    setGeneratingLetter(true)
    try {
      const res = await fetch('/api/ai/cover-letter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicationId: app.id,
          resumeText: selectedResume.parsedText,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error ?? 'Generation failed')
        return
      }
      setApp(prev => prev ? { ...prev, coverLetterDraft: data.data } : null)
      toast.success('Cover letter draft generated!')
    } catch {
      toast.error('Cover letter generation failed')
    } finally {
      setGeneratingLetter(false)
    }
  }

  async function handleGenerateInterviewTopics() {
    if (!app) return
    const selectedResume = resumes.find(r => r.id === selectedResumeId)
    if (!selectedResume || !selectedResume.parsedText) {
      toast.error('Please select a resume first.')
      return
    }

    setGeneratingQuestions(true)
    try {
      const res = await fetch('/api/ai/interview-topics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicationId: app.id,
          resumeText: selectedResume.parsedText,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error ?? 'Generation failed')
        return
      }
      setApp(prev => prev ? { ...prev, interviewTopics: data.data } : null)
      toast.success('Interview questions generated!')
    } catch {
      toast.error('Failed to generate interview topics')
    } finally {
      setGeneratingQuestions(false)
    }
  }

  async function handleDelete() {
    if (!confirm('Are you sure you want to delete this application? This action cannot be undone.')) return
    try {
      const res = await fetch(`/api/applications/${id}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('Application deleted successfully')
        router.push('/applications')
      }
    } catch {
      toast.error('Failed to delete application')
    }
  }

  async function handleAddInterview(e: React.FormEvent) {
    e.preventDefault()
    try {
      const res = await fetch(`/api/applications/${id}/interviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newInterview,
          scheduledAt: new Date(newInterview.scheduledAt).toISOString(),
        }),
      })
      if (res.ok) {
        toast.success('Interview scheduled!')
        setShowInterviewModal(false)
        fetchApplication()
      }
    } catch {
      toast.error('Failed to add interview')
    }
  }

  async function handleAddReminder(e: React.FormEvent) {
    e.preventDefault()
    try {
      const res = await fetch('/api/reminders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newReminder,
          applicationId: app?.id,
          scheduledAt: new Date(newReminder.scheduledAt).toISOString(),
        }),
      })
      if (res.ok) {
        toast.success('Reminder added!')
        setShowReminderModal(false)
        fetchApplication()
      }
    } catch {
      toast.error('Failed to add reminder')
    }
  }

  const parsedFitBreakdown = app?.fitBreakdown ? (app.fitBreakdown as any) : null
  const parsedSuggestions = app?.resumeSuggestions ? (app.resumeSuggestions as any) : null
  const parsedInterviewTopics = app?.interviewTopics ? (app.interviewTopics as any) : null

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <TopNav title="Application Details" />
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <LoadingSpinner size={40} />
        </div>
      </div>
    )
  }

  if (!app) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <TopNav title="Application Not Found" />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
          <p>This job application could not be found.</p>
          <button className="btn btn-primary" onClick={() => router.push('/applications')}>Back to Applications</button>
        </div>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <TopNav title={`${app.companyName} — ${app.jobTitle}`} />

      <div style={{ flex: 1, padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 24 }}>
        {/* Header Section */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 56, height: 56, borderRadius: 12, background: 'linear-gradient(135deg, #6366F1, #8B5CF6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 800, color: 'white' }}>
              {app.companyName[0]}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <h1 style={{ fontSize: 24, fontWeight: 700, margin: 0, color: '#E6EDF3' }}>{app.jobTitle}</h1>
                <button onClick={handleToggleFavorite} style={{ background: 'none', border: 'none', cursor: 'pointer', color: app.isFavorite ? '#F59E0B' : '#484F58' }}>
                  <Star size={20} fill={app.isFavorite ? '#F59E0B' : 'none'} />
                </button>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 4, flexWrap: 'wrap' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 14, color: '#8B949E' }}>
                  <Building2 size={14} /> {app.companyName}
                </span>
                <span style={{ color: '#484F58' }}>•</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 14, color: '#8B949E' }}>
                  <MapPin size={14} /> {app.location || 'Remote'} ({app.locationType?.toLowerCase()})
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {/* Status Select dropdown */}
            <select
              value={app.status}
              onChange={e => handleStatusChange(e.target.value)}
              className="input-base"
              style={{ width: 140, background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}
            >
              {['SAVED', 'APPLIED', 'SCREENING', 'INTERVIEW', 'OFFER', 'ACCEPTED', 'REJECTED', 'WITHDRAWN', 'GHOSTED'].map(st => (
                <option key={st} value={st}>{st.charAt(0) + st.slice(1).toLowerCase()}</option>
              ))}
            </select>

            <button onClick={() => router.push(`/applications/${app.id}/edit`)} className="btn btn-ghost">Edit</button>
            <button onClick={handleDelete} className="btn btn-danger" style={{ padding: 10 }}><Trash2 size={16} /></button>
          </div>
        </div>

        {/* Details and AI Panel split layout */}
        <div style={{ gap: 24, display: 'flex', flexDirection: 'row', flexWrap: 'wrap' }} className="details-layout-wrapper">
          
          {/* Left panel (Details, Timeline, Notes, Interviews) */}
          <div ref={detailsRef} style={{ flex: '3 1 600px', display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Custom Tabs */}
            <div className="glass" style={{ display: 'flex', padding: 4, gap: 4, borderRadius: 12 }}>
              {[
                { id: 'details', label: 'Overview', icon: Briefcase },
                { id: 'timeline', label: 'Timeline & History', icon: History },
                { id: 'interviews', label: 'Interviews & Reminders', icon: Calendar },
                { id: 'notes', label: 'Notes & Contacts', icon: MessageSquare },
              ].map(t => (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id as any)}
                  style={{
                    flex: 1, padding: '10px', borderRadius: 8, fontSize: 13, fontWeight: 600, border: 'none', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                    background: activeTab === t.id ? 'var(--accent)' : 'transparent',
                    color: activeTab === t.id ? 'white' : '#8B949E',
                  }}
                >
                  <t.icon size={14} />
                  <span>{t.label}</span>
                </button>
              ))}
            </div>

            {/* Tab content area */}
            <div className="glass" style={{ padding: 24, minHeight: 380 }}>
              {activeTab === 'details' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20 }}>
                    <div>
                      <span style={{ fontSize: 12, color: '#8B949E', textTransform: 'uppercase', fontWeight: 600 }}>Salary Range</span>
                      <p style={{ fontSize: 16, fontWeight: 600, marginTop: 4, color: '#E6EDF3' }}>
                        {formatSalaryRange(app.salaryMin, app.salaryMax, app.currency ?? 'INR')}
                      </p>
                    </div>
                    <div>
                      <span style={{ fontSize: 12, color: '#8B949E', textTransform: 'uppercase', fontWeight: 600 }}>Priority</span>
                      <p style={{ fontSize: 16, fontWeight: 600, marginTop: 4, color: '#E6EDF3' }}>
                        {app.priority}
                      </p>
                    </div>
                    <div>
                      <span style={{ fontSize: 12, color: '#8B949E', textTransform: 'uppercase', fontWeight: 600 }}>Job Listing URL</span>
                      <div style={{ marginTop: 4 }}>
                        {app.jobUrl ? (
                          <a href={app.jobUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#6366F1', display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 14, fontWeight: 600 }}>
                            View Job Post <LinkIcon size={14} />
                          </a>
                        ) : (
                          <span style={{ fontSize: 14, color: '#484F58' }}>No link provided</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div>
                    <span style={{ fontSize: 12, color: '#8B949E', textTransform: 'uppercase', fontWeight: 600, display: 'block', marginBottom: 8 }}>Job Description</span>
                    <div style={{ background: 'var(--bg-tertiary)', padding: 16, borderRadius: 8, fontSize: 14, color: '#E6EDF3', whiteSpace: 'pre-wrap', border: '1px solid var(--border)' }}>
                      {app.jobDescription || 'No job description provided.'}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'timeline' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <h3 style={{ fontSize: 16, fontWeight: 700, color: '#E6EDF3', marginBottom: 12 }}>Status Timeline</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16, position: 'relative', paddingLeft: 20 }}>
                    <div style={{ position: 'absolute', left: 4, top: 8, bottom: 8, width: 2, background: 'var(--border)' }} />
                    {app.statusHistory.length === 0 ? (
                      <p style={{ color: '#8B949E', fontSize: 14 }}>No status history available.</p>
                    ) : (
                      app.statusHistory.map((hist, i) => (
                        <div key={hist.id} style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 4 }}>
                          <div style={{ position: 'absolute', left: -21, top: 4, width: 8, height: 8, borderRadius: '50%', background: '#6366F1' }} />
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ fontSize: 14, fontWeight: 600, color: '#E6EDF3' }}>
                              Moved to {hist.toStatus}
                            </span>
                            <span style={{ fontSize: 12, color: '#8B949E' }}>
                              {formatRelativeDate(hist.changedAt)}
                            </span>
                          </div>
                          {hist.note && <p style={{ fontSize: 13, color: '#8B949E', margin: 0 }}>{hist.note}</p>}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'interviews' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ fontSize: 16, fontWeight: 700, color: '#E6EDF3' }}>Interviews</h3>
                    <button onClick={() => setShowInterviewModal(true)} className="btn btn-ghost" style={{ padding: '6px 12px', fontSize: 12 }}>
                      <Plus size={14} /> Schedule Interview
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {app.interviews.length === 0 ? (
                      <p style={{ color: '#8B949E', fontSize: 14 }}>No interviews scheduled yet.</p>
                    ) : (
                      app.interviews.map(iv => (
                        <div key={iv.id} className="glass" style={{ padding: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div>
                            <span style={{ fontSize: 11, background: 'rgba(99,102,241,0.15)', color: '#6366F1', padding: '2px 8px', borderRadius: 4, fontWeight: 600 }}>
                              Round {iv.round} — {iv.type}
                            </span>
                            <h4 style={{ fontSize: 14, fontWeight: 600, color: '#E6EDF3', marginTop: 8 }}>Scheduled for {formatDate(iv.scheduledAt, 'PPP p')}</h4>
                            {iv.location && <p style={{ fontSize: 13, color: '#8B949E', display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}><MapPin size={12} /> {iv.location}</p>}
                            {iv.interviewers && <p style={{ fontSize: 13, color: '#8B949E', display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}><Users size={12} /> Interviewers: {iv.interviewers}</p>}
                            {iv.notes && <p style={{ fontSize: 13, color: '#8B949E', marginTop: 8, fontStyle: 'italic' }}>Note: {iv.notes}</p>}
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: 16 }}>
                    <h3 style={{ fontSize: 16, fontWeight: 700, color: '#E6EDF3' }}>Reminders</h3>
                    <button onClick={() => setShowReminderModal(true)} className="btn btn-ghost" style={{ padding: '6px 12px', fontSize: 12 }}>
                      <Plus size={14} /> Set Reminder
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {app.reminders.length === 0 ? (
                      <p style={{ color: '#8B949E', fontSize: 14 }}>No reminders set.</p>
                    ) : (
                      app.reminders.map(rem => (
                        <div key={rem.id} className="glass" style={{ padding: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <span style={{ fontSize: 11, background: rem.isSent ? 'rgba(16,185,129,0.15)' : 'rgba(245,158,11,0.15)', color: rem.isSent ? '#10B981' : '#F59E0B', padding: '2px 8px', borderRadius: 4, fontWeight: 600 }}>
                              {rem.isSent ? 'Sent' : 'Upcoming'}
                            </span>
                            <h4 style={{ fontSize: 14, fontWeight: 600, color: '#E6EDF3', marginTop: 8 }}>{rem.title}</h4>
                            {rem.message && <p style={{ fontSize: 13, color: '#8B949E', marginTop: 2 }}>{rem.message}</p>}
                            <p style={{ fontSize: 12, color: '#8B949E', marginTop: 4 }}>Due: {formatDate(rem.scheduledAt, 'PPP p')}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'notes' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div>
                    <h3 style={{ fontSize: 16, fontWeight: 700, color: '#E6EDF3', marginBottom: 12 }}>Contacts</h3>
                    <div className="glass" style={{ padding: 16 }}>
                      {app.contactName ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                          <p style={{ fontSize: 15, fontWeight: 600, color: '#E6EDF3', margin: 0 }}>{app.contactName}</p>
                          {app.contactEmail && <p style={{ fontSize: 13, color: '#8B949E', margin: 0 }}>Email: <a href={`mailto:${app.contactEmail}`} style={{ color: '#6366F1' }}>{app.contactEmail}</a></p>}
                          {app.contactLinkedIn && <p style={{ fontSize: 13, color: '#8B949E', margin: 0 }}>LinkedIn: <a href={app.contactLinkedIn} target="_blank" rel="noopener noreferrer" style={{ color: '#6366F1' }}>View Profile</a></p>}
                        </div>
                      ) : (
                        <p style={{ color: '#8B949E', fontSize: 14, margin: 0 }}>No contacts details added for this application.</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 style={{ fontSize: 16, fontWeight: 700, color: '#E6EDF3', marginBottom: 12 }}>Personal Notes</h3>
                    <div style={{ background: 'var(--bg-tertiary)', padding: 16, borderRadius: 8, fontSize: 14, color: '#E6EDF3', whiteSpace: 'pre-wrap', border: '1px solid var(--border)' }}>
                      {app.notes || 'No notes added yet.'}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right panel (AI Analysis Panel) */}
          <div ref={aiRef} style={{ flex: '2 1 400px', display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="glass" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <BrainCircuit size={18} color="#6366F1" />
                <h2 style={{ fontSize: 18, fontWeight: 700, color: '#E6EDF3', margin: 0 }}>AI Fit Analysis</h2>
              </div>

              {/* Select resume for analysis */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#8B949E' }}>Select Resume for Analysis</label>
                <select
                  value={selectedResumeId}
                  onChange={e => setSelectedResumeId(e.target.value)}
                  className="input-base"
                  style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}
                >
                  <option value="">-- Choose Resume --</option>
                  {resumes.map(r => (
                    <option key={r.id} value={r.id}>{r.name} {r.isDefault ? '(Default)' : ''}</option>
                  ))}
                </select>
              </div>

              {app.fitScore != null ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                    <FitScoreRing score={app.fitScore} size={84} strokeWidth={8} showLabel={true} />
                    <div>
                      <h3 style={{ fontSize: 16, fontWeight: 700, color: '#E6EDF3' }}>Matching Score</h3>
                      <p style={{ fontSize: 13, color: '#8B949E', marginTop: 4 }}>Last analyzed {formatDate(app.aiAnalyzedAt, 'PP')}</p>
                    </div>
                  </div>

                  <p style={{ fontSize: 14, color: '#E6EDF3', lineHeight: '1.5', background: 'var(--bg-tertiary)', padding: 12, borderRadius: 8 }}>
                    {app.fitSummary}
                  </p>

                  {/* Fit score breakdown stats */}
                  {parsedFitBreakdown && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <h4 style={{ fontSize: 12, fontWeight: 600, color: '#8B949E', textTransform: 'uppercase' }}>Breakdown</h4>
                      {[
                        { label: 'Technical Skills', val: parsedFitBreakdown.technicalSkills },
                        { label: 'Experience Alignment', val: parsedFitBreakdown.experience },
                        { label: 'Keywords Matched', val: parsedFitBreakdown.keywords },
                        { label: 'Education Match', val: parsedFitBreakdown.education },
                      ].map(item => (
                        <div key={item.label}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                            <span style={{ color: '#8B949E' }}>{item.label}</span>
                            <span style={{ fontWeight: 600 }}>{item.val}%</span>
                          </div>
                          <div style={{ height: 6, background: 'var(--bg-tertiary)', borderRadius: 3, overflow: 'hidden' }}>
                            <div style={{ width: `${item.val}%`, height: '100%', background: '#6366F1', borderRadius: 3 }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Suggestions list */}
                  {parsedSuggestions && parsedSuggestions.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, borderTop: '1px solid var(--border)', paddingTop: 16 }}>
                      <h4 style={{ fontSize: 14, fontWeight: 700, color: '#E6EDF3' }}>Resume Suggestions</h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {parsedSuggestions.map((sug: any, index: number) => (
                          <div key={index} className="glass" style={{ padding: 12, fontSize: 13, background: 'rgba(255,255,255,0.01)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                              <span style={{ fontSize: 11, background: sug.priority === 'HIGH' ? 'rgba(239,68,68,0.15)' : 'rgba(245,158,11,0.15)', color: sug.priority === 'HIGH' ? '#EF4444' : '#F59E0B', padding: '2px 6px', borderRadius: 4, fontWeight: 600 }}>
                                {sug.priority} Priority
                              </span>
                              <span style={{ color: '#8B949E', fontSize: 11, fontWeight: 600 }}>{sug.section}</span>
                            </div>
                            <p style={{ color: '#E6EDF3', fontWeight: 600, margin: '4px 0 2px 0' }}>{sug.suggestion}</p>
                            <p style={{ color: '#8B949E', margin: 0, fontSize: 12 }}>{sug.reason}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Interview topics Section */}
                  {parsedInterviewTopics ? (
                    <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16 }}>
                      <h4 style={{ fontSize: 14, fontWeight: 700, color: '#E6EDF3', marginBottom: 12 }}>Predicted Interview Topics</h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {['technical', 'behavioral', 'systemDesign'].map((cat: string) => {
                          const topics = parsedInterviewTopics[cat] as any[]
                          if (!topics || topics.length === 0) return null
                          return (
                            <div key={cat}>
                              <h5 style={{ fontSize: 12, fontWeight: 700, color: '#8B949E', textTransform: 'capitalize', marginBottom: 6 }}>{cat.replace(/([A-Z])/g, ' $1')}</h5>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                {topics.slice(0, 2).map((top, idx) => (
                                  <div key={idx} style={{ background: 'var(--bg-tertiary)', padding: 10, borderRadius: 6, fontSize: 13 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, color: '#E6EDF3', fontSize: 12 }}>
                                      <span>{top.topic}</span>
                                      <span style={{ color: top.likelihood === 'HIGH' ? '#EF4444' : '#F59E0B' }}>{top.likelihood}</span>
                                    </div>
                                    <p style={{ color: '#8B949E', margin: '4px 0 0 0', fontSize: 12 }}>Q: {top.sampleQuestion}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={handleGenerateInterviewTopics}
                      disabled={generatingQuestions}
                      className="btn btn-ghost"
                      style={{ width: '100%', marginTop: 12 }}
                    >
                      {generatingQuestions ? <LoadingSpinner size={16} /> : 'Generate Predicted Interview Prep'}
                    </button>
                  )}

                  {/* Cover letter draft */}
                  {app.coverLetterDraft ? (
                    <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                        <h4 style={{ fontSize: 14, fontWeight: 700, color: '#E6EDF3', margin: 0 }}>Cover Letter Draft</h4>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(app.coverLetterDraft ?? '')
                            toast.success('Copied to clipboard!')
                          }}
                          className="btn btn-ghost"
                          style={{ padding: '4px 8px', fontSize: 11 }}
                        >
                          Copy
                        </button>
                      </div>
                      <div style={{ background: 'var(--bg-tertiary)', padding: 12, borderRadius: 8, fontSize: 13, color: '#8B949E', maxHeight: 200, overflowY: 'auto', whiteSpace: 'pre-wrap', border: '1px solid var(--border)' }}>
                        {app.coverLetterDraft}
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={handleGenerateCoverLetter}
                      disabled={generatingLetter}
                      className="btn btn-ghost"
                      style={{ width: '100%' }}
                    >
                      {generatingLetter ? <LoadingSpinner size={16} /> : 'Generate Cover Letter Draft'}
                    </button>
                  )}

                  <button
                    onClick={handleTriggerAnalysis}
                    disabled={analyzing}
                    className="btn btn-primary"
                    style={{ width: '100%', background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}
                  >
                    {analyzing ? <LoadingSpinner size={16} /> : 'Re-Analyze application'}
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px 0', textAlign: 'center', gap: 12 }}>
                  <AlertTriangle size={32} color="#F59E0B" />
                  <div>
                    <h3 style={{ fontSize: 15, fontWeight: 600, color: '#E6EDF3' }}>Not Analyzed Yet</h3>
                    <p style={{ fontSize: 13, color: '#8B949E', marginTop: 4 }}>Compare your resume to this job description to get a resume-fit score, predicted interview topics, and suggestions.</p>
                  </div>
                  <button
                    onClick={handleTriggerAnalysis}
                    disabled={analyzing || !selectedResumeId}
                    className="btn btn-primary"
                    style={{ width: '100%', marginTop: 8 }}
                  >
                    {analyzing ? <LoadingSpinner size={16} /> : 'Analyze Fit Now'}
                  </button>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Schedule Interview Modal */}
      {showInterviewModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 24 }}>
          <div className="glass" style={{ width: '100%', maxWidth: 460, padding: 24 }}>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: '#E6EDF3', marginBottom: 16 }}>Schedule Interview</h3>
            <form onSubmit={handleAddInterview} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#8B949E', display: 'block', marginBottom: 6 }}>Round Type</label>
                <select
                  value={newInterview.type}
                  onChange={e => setNewInterview(prev => ({ ...prev, type: e.target.value }))}
                  className="input-base"
                >
                  {['SCREENING', 'TECHNICAL', 'SYSTEM_DESIGN', 'HR', 'CULTURAL', 'ASSIGNMENT', 'FINAL'].map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#8B949E', display: 'block', marginBottom: 6 }}>Scheduled Time</label>
                <input
                  type="datetime-local"
                  required
                  value={newInterview.scheduledAt}
                  onChange={e => setNewInterview(prev => ({ ...prev, scheduledAt: e.target.value }))}
                  className="input-base"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#8B949E', display: 'block', marginBottom: 6 }}>Duration (mins)</label>
                  <input
                    type="number"
                    value={newInterview.duration}
                    onChange={e => setNewInterview(prev => ({ ...prev, duration: Number(e.target.value) }))}
                    className="input-base"
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#8B949E', display: 'block', marginBottom: 6 }}>Location / Link</label>
                  <input
                    type="text"
                    value={newInterview.location}
                    onChange={e => setNewInterview(prev => ({ ...prev, location: e.target.value }))}
                    className="input-base"
                    placeholder="Zoom, Google Meet, On-site"
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#8B949E', display: 'block', marginBottom: 6 }}>Interviewers</label>
                <input
                  type="text"
                  value={newInterview.interviewers}
                  onChange={e => setNewInterview(prev => ({ ...prev, interviewers: e.target.value }))}
                  className="input-base"
                  placeholder="John Doe, Jane Smith"
                />
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#8B949E', display: 'block', marginBottom: 6 }}>Notes</label>
                <textarea
                  value={newInterview.notes}
                  onChange={e => setNewInterview(prev => ({ ...prev, notes: e.target.value }))}
                  className="input-base"
                  placeholder="Focus areas, preparation notes..."
                  style={{ minHeight: 60 }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 8 }}>
                <button type="button" onClick={() => setShowInterviewModal(false)} className="btn btn-ghost">Cancel</button>
                <button type="submit" className="btn btn-primary">Schedule</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Set Reminder Modal */}
      {showReminderModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 24 }}>
          <div className="glass" style={{ width: '100%', maxWidth: 400, padding: 24 }}>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: '#E6EDF3', marginBottom: 16 }}>Set Reminder</h3>
            <form onSubmit={handleAddReminder} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#8B949E', display: 'block', marginBottom: 6 }}>Reminder Title</label>
                <input
                  type="text"
                  required
                  value={newReminder.title}
                  onChange={e => setNewReminder(prev => ({ ...prev, title: e.target.value }))}
                  className="input-base"
                  placeholder="Follow up on interview status"
                />
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#8B949E', display: 'block', marginBottom: 6 }}>Description / Message</label>
                <textarea
                  value={newReminder.message}
                  onChange={e => setNewReminder(prev => ({ ...prev, message: e.target.value }))}
                  className="input-base"
                  placeholder="Send polite email checking in..."
                  style={{ minHeight: 60 }}
                />
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#8B949E', display: 'block', marginBottom: 6 }}>Scheduled Time</label>
                <input
                  type="datetime-local"
                  required
                  value={newReminder.scheduledAt}
                  onChange={e => setNewReminder(prev => ({ ...prev, scheduledAt: e.target.value }))}
                  className="input-base"
                />
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#8B949E', display: 'block', marginBottom: 6 }}>Reminder Type</label>
                <select
                  value={newReminder.type}
                  onChange={e => setNewReminder(prev => ({ ...prev, type: e.target.value }))}
                  className="input-base"
                >
                  {['FOLLOW_UP', 'INTERVIEW_PREP', 'DEADLINE', 'CUSTOM'].map(t => (
                    <option key={t} value={t}>{t.replace('_', ' ')}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 8 }}>
                <button type="button" onClick={() => setShowReminderModal(false)} className="btn btn-ghost">Cancel</button>
                <button type="submit" className="btn btn-primary">Save Reminder</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
