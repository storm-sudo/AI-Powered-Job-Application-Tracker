'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { animate } from 'animejs'
import { TopNav } from '@/components/layout/TopNav'
import { PageHeader } from '@/components/shared/PageHeader'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { toast } from 'sonner'
import { Check, ChevronRight, ChevronLeft, Sparkles } from 'lucide-react'
import type { ApplicationStatus, LocationType, Priority } from '@prisma/client'

const STEPS = ['Job Info', 'Status & Priority', 'Review']

const STATUSES: ApplicationStatus[] = ['SAVED','APPLIED','SCREENING','INTERVIEW','OFFER']
const PRIORITIES: Priority[] = ['LOW','MEDIUM','HIGH','DREAM']
const PRIORITY_LABELS: Record<string, { label: string; desc: string; color: string }> = {
  LOW:    { label: 'Low',    desc: 'Just exploring',    color: '#6B7280' },
  MEDIUM: { label: 'Medium', desc: 'Good opportunity',  color: '#3B82F6' },
  HIGH:   { label: 'High',   desc: 'Strong interest',   color: '#F97316' },
  DREAM:  { label: '★ Dream', desc: 'Top priority!',   color: '#F59E0B' },
}

const SOURCES = ['LinkedIn', 'Naukri', 'Indeed', 'Company Website', 'Referral', 'AngelList', 'Other']

export default function NewApplicationPage() {
  const router = useRouter()
  const formRef = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [aiLoading, setAiLoading] = useState(false)

  const [form, setForm] = useState({
    companyName: '', jobTitle: '', jobUrl: '', jobDescription: '',
    location: '', locationType: 'REMOTE' as LocationType,
    salaryMin: '', salaryMax: '', currency: 'INR',
    source: '', appliedDate: '', deadlineDate: '',
    status: 'SAVED' as ApplicationStatus,
    priority: 'MEDIUM' as Priority,
    contactName: '', contactEmail: '', contactLinkedIn: '',
    notes: '',
  })

  function set(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }))
  }

  useEffect(() => {
    if (formRef.current) {
      animate(formRef.current.querySelectorAll('.step-field'), {
        opacity: [0, 1], translateY: [12, 0],
        delay: (el: Element, i: number) => i * 50,
        duration: 350, ease: 'outQuart',
      })
    }
  }, [step])

  function nextStep() {
    if (step === 0 && !form.companyName.trim()) { toast.error('Company name is required'); return }
    if (step === 0 && !form.jobTitle.trim()) { toast.error('Job title is required'); return }
    setStep(s => s + 1)
  }

  async function handleSubmit(analyze: boolean) {
    setLoading(true)
    try {
      const body = {
        ...form,
        salaryMin: form.salaryMin ? Number(form.salaryMin) : null,
        salaryMax: form.salaryMax ? Number(form.salaryMax) : null,
        appliedDate: form.appliedDate ? new Date(form.appliedDate).toISOString() : null,
        deadlineDate: form.deadlineDate ? new Date(form.deadlineDate).toISOString() : null,
        jobUrl: form.jobUrl || null,
        contactEmail: form.contactEmail || null,
      }

      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      if (!res.ok) { toast.error('Failed to create application'); return }
      const data = await res.json()
      toast.success('Application saved!')

      if (analyze && data.data?.id) {
        router.push(`/applications/${data.data.id}?analyze=true`)
      } else {
        router.push('/applications')
      }
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = { display: 'block', marginBottom: 6 } as React.CSSProperties

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <TopNav title="Add Application" breadcrumb="Applications" />

      <div style={{ flex: 1, padding: '24px 28px', maxWidth: 760, width: '100%', margin: '0 auto' }}>
        <PageHeader title="Add New Application" description="Track a new job opportunity" />

        {/* Step indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginBottom: 32 }}>
          {STEPS.map((s, i) => (
            <div key={s} style={{ display: 'flex', alignItems: 'center', flex: i < STEPS.length - 1 ? 1 : 'none' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{
                  width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700,
                  background: i < step ? '#6366F1' : i === step ? 'rgba(99,102,241,0.2)' : 'var(--bg-tertiary)',
                  color: i <= step ? (i < step ? 'white' : '#6366F1') : '#8B949E',
                  border: i === step ? '2px solid #6366F1' : '2px solid transparent',
                  transition: 'all 0.3s',
                }}>
                  {i < step ? <Check size={14} /> : i + 1}
                </div>
                <span style={{ fontSize: 13, fontWeight: i === step ? 700 : 400, color: i === step ? '#E6EDF3' : '#8B949E' }}>{s}</span>
              </div>
              {i < STEPS.length - 1 && (
                <div style={{ flex: 1, height: 1, background: i < step ? '#6366F1' : 'var(--border)', margin: '0 12px', transition: 'background 0.3s' }} />
              )}
            </div>
          ))}
        </div>

        {/* Form */}
        <div ref={formRef} className="glass" style={{ padding: 32 }}>
          {step === 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div className="step-field" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label style={{ ...inputStyle, fontSize: 13, fontWeight: 600, color: '#8B949E' }}>Company Name *</label>
                  <input className="input-base" value={form.companyName} onChange={e => set('companyName', e.target.value)} placeholder="e.g. Stripe, Vercel" required />
                </div>
                <div>
                  <label style={{ ...inputStyle, fontSize: 13, fontWeight: 600, color: '#8B949E' }}>Job Title *</label>
                  <input className="input-base" value={form.jobTitle} onChange={e => set('jobTitle', e.target.value)} placeholder="e.g. Senior Full Stack Engineer" required />
                </div>
              </div>

              <div className="step-field">
                <label style={{ ...inputStyle, fontSize: 13, fontWeight: 600, color: '#8B949E' }}>Job URL</label>
                <input className="input-base" type="url" value={form.jobUrl} onChange={e => set('jobUrl', e.target.value)} placeholder="https://jobs.stripe.com/..." />
              </div>

              <div className="step-field">
                <label style={{ ...inputStyle, fontSize: 13, fontWeight: 600, color: '#8B949E' }}>Job Description <span style={{ color: '#6366F1' }}>(needed for AI analysis)</span></label>
                <textarea className="input-base" value={form.jobDescription} onChange={e => set('jobDescription', e.target.value)} placeholder="Paste the full job description here..." rows={6} style={{ resize: 'vertical', lineHeight: 1.6 }} />
              </div>

              <div className="step-field" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 120px', gap: 16 }}>
                <div>
                  <label style={{ ...inputStyle, fontSize: 13, fontWeight: 600, color: '#8B949E' }}>Location</label>
                  <input className="input-base" value={form.location} onChange={e => set('location', e.target.value)} placeholder="Remote / Bangalore" />
                </div>
                <div>
                  <label style={{ ...inputStyle, fontSize: 13, fontWeight: 600, color: '#8B949E' }}>Work Type</label>
                  <select className="input-base" value={form.locationType} onChange={e => set('locationType', e.target.value)} style={{ cursor: 'pointer' }}>
                    <option value="REMOTE">Remote</option>
                    <option value="HYBRID">Hybrid</option>
                    <option value="ONSITE">On-site</option>
                  </select>
                </div>
                <div>
                  <label style={{ ...inputStyle, fontSize: 13, fontWeight: 600, color: '#8B949E' }}>Currency</label>
                  <select className="input-base" value={form.currency} onChange={e => set('currency', e.target.value)} style={{ cursor: 'pointer' }}>
                    <option>INR</option><option>USD</option><option>EUR</option><option>GBP</option>
                  </select>
                </div>
              </div>

              <div className="step-field" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
                <div>
                  <label style={{ ...inputStyle, fontSize: 13, fontWeight: 600, color: '#8B949E' }}>Salary Min</label>
                  <input className="input-base" type="number" value={form.salaryMin} onChange={e => set('salaryMin', e.target.value)} placeholder="1200000" />
                </div>
                <div>
                  <label style={{ ...inputStyle, fontSize: 13, fontWeight: 600, color: '#8B949E' }}>Salary Max</label>
                  <input className="input-base" type="number" value={form.salaryMax} onChange={e => set('salaryMax', e.target.value)} placeholder="1800000" />
                </div>
                <div>
                  <label style={{ ...inputStyle, fontSize: 13, fontWeight: 600, color: '#8B949E' }}>Source</label>
                  <select className="input-base" value={form.source} onChange={e => set('source', e.target.value)} style={{ cursor: 'pointer' }}>
                    <option value="">Select...</option>
                    {SOURCES.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              <div className="step-field" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label style={{ ...inputStyle, fontSize: 13, fontWeight: 600, color: '#8B949E' }}>Applied Date</label>
                  <input className="input-base" type="date" value={form.appliedDate} onChange={e => set('appliedDate', e.target.value)} />
                </div>
                <div>
                  <label style={{ ...inputStyle, fontSize: 13, fontWeight: 600, color: '#8B949E' }}>Deadline</label>
                  <input className="input-base" type="date" value={form.deadlineDate} onChange={e => set('deadlineDate', e.target.value)} />
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div className="step-field">
                <label style={{ fontSize: 13, fontWeight: 600, color: '#8B949E', display: 'block', marginBottom: 10 }}>Application Status</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {STATUSES.map(s => (
                    <button key={s} onClick={() => set('status', s)} style={{
                      padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer',
                      background: form.status === s ? '#6366F1' : 'rgba(99,102,241,0.08)',
                      color: form.status === s ? 'white' : '#8B949E',
                      border: form.status === s ? '1px solid #6366F1' : '1px solid var(--border)',
                      transition: 'all 0.15s',
                    }}>
                      {s.charAt(0) + s.slice(1).toLowerCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="step-field">
                <label style={{ fontSize: 13, fontWeight: 600, color: '#8B949E', display: 'block', marginBottom: 10 }}>Priority</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
                  {PRIORITIES.map(p => {
                    const cfg = PRIORITY_LABELS[p]
                    const active = form.priority === p
                    return (
                      <button key={p} onClick={() => set('priority', p)} style={{
                        padding: '14px 12px', borderRadius: 12, cursor: 'pointer', textAlign: 'center',
                        background: active ? `${cfg.color}18` : 'var(--bg-tertiary)',
                        border: active ? `2px solid ${cfg.color}` : '2px solid var(--border)',
                        transition: 'all 0.15s',
                      }}>
                        <p style={{ fontSize: 14, fontWeight: 700, color: active ? cfg.color : '#E6EDF3', margin: '0 0 4px' }}>{cfg.label}</p>
                        <p style={{ fontSize: 11, color: '#8B949E', margin: 0 }}>{cfg.desc}</p>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="step-field" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label style={{ ...inputStyle, fontSize: 13, fontWeight: 600, color: '#8B949E' }}>Contact Name</label>
                  <input className="input-base" value={form.contactName} onChange={e => set('contactName', e.target.value)} placeholder="Recruiter name" />
                </div>
                <div>
                  <label style={{ ...inputStyle, fontSize: 13, fontWeight: 600, color: '#8B949E' }}>Contact Email</label>
                  <input className="input-base" type="email" value={form.contactEmail} onChange={e => set('contactEmail', e.target.value)} placeholder="recruiter@company.com" />
                </div>
              </div>

              <div className="step-field">
                <label style={{ ...inputStyle, fontSize: 13, fontWeight: 600, color: '#8B949E' }}>Notes</label>
                <textarea className="input-base" value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Any initial impressions, referrals, or notes..." rows={4} style={{ resize: 'vertical' }} />
              </div>
            </div>
          )}

          {step === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <h3 className="step-field" style={{ fontSize: 16, fontWeight: 700, color: '#E6EDF3', fontFamily: 'Plus Jakarta Sans', margin: 0 }}>Review Your Application</h3>
              {([
                ['Company', form.companyName], ['Role', form.jobTitle],
                ['Status', form.status], ['Priority', form.priority],
                ['Location', `${form.location || '—'} (${form.locationType})`],
                ['Source', form.source || '—'],
                ['Applied Date', form.appliedDate || '—'],
                ['Salary', form.salaryMin || form.salaryMax ? `${form.currency} ${form.salaryMin || '?'} – ${form.salaryMax || '?'}` : '—'],
                ['Job Description', form.jobDescription ? `${form.jobDescription.substring(0, 100)}...` : 'Not provided'],
              ] as [string, string][]).map(([label, value]) => (
                <div key={label} className="step-field" style={{ display: 'flex', gap: 16, padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ fontSize: 13, color: '#8B949E', minWidth: 140, fontWeight: 600 }}>{label}</span>
                  <span style={{ fontSize: 13, color: '#E6EDF3' }}>{value}</span>
                </div>
              ))}

              <div className="step-field" style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                <button
                  onClick={() => handleSubmit(true)}
                  disabled={loading}
                  className="btn btn-primary"
                  style={{ flex: 1, height: 48, fontSize: 15 }}
                >
                  {loading ? <LoadingSpinner size={20} /> : <><Sparkles size={18} /> Save &amp; Analyze with AI</>}
                </button>
                <button
                  onClick={() => handleSubmit(false)}
                  disabled={loading}
                  className="btn btn-ghost"
                  style={{ flex: 1, height: 48, fontSize: 15 }}
                >
                  Save Only
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 20 }}>
          {step > 0 ? (
            <button onClick={() => setStep(s => s - 1)} className="btn btn-ghost">
              <ChevronLeft size={16} /> Back
            </button>
          ) : <div />}
          {step < 2 && (
            <button onClick={nextStep} className="btn btn-primary">
              Next <ChevronRight size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
