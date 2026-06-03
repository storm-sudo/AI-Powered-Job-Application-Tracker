'use client'

import { useState, useEffect, useRef } from 'react'
import { animate, stagger } from 'animejs'
import { TopNav } from '@/components/layout/TopNav'
import { PageHeader } from '@/components/shared/PageHeader'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { EmptyState } from '@/components/shared/EmptyState'
import { Bell, Plus, Trash2, Clock, Briefcase } from 'lucide-react'
import { toast } from 'sonner'
import { formatDate, formatRelativeDate, isOverdue } from '@/lib/utils'
import { STATUS_CONFIG } from '@/types'
import type { Reminder, ReminderType } from '@prisma/client'

type ReminderWithApp = Reminder & { application?: { companyName: string; jobTitle: string } | null }

const TYPE_CONFIG: Record<ReminderType, { label: string; color: string }> = {
  FOLLOW_UP:      { label: 'Follow Up',     color: '#3B82F6' },
  INTERVIEW_PREP: { label: 'Interview Prep', color: '#F97316' },
  DEADLINE:       { label: 'Deadline',       color: '#EF4444' },
  CUSTOM:         { label: 'Custom',         color: '#8B5CF6' },
}

export default function RemindersPage() {
  const [reminders, setReminders] = useState<ReminderWithApp[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ title: '', message: '', scheduledAt: '', type: 'FOLLOW_UP' as ReminderType })
  const [creating, setCreating] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)

  async function fetchReminders() {
    const res = await fetch('/api/reminders')
    const data = await res.json()
    setReminders(data.data ?? [])
    setLoading(false)
  }

  useEffect(() => { fetchReminders() }, [])

  useEffect(() => {
    if (!loading && listRef.current) {
      animate(listRef.current.querySelectorAll('.reminder-item'), {
        opacity: [0, 1], translateX: [-12, 0], delay: stagger(50), duration: 350, ease: 'outQuart',
      })
    }
  }, [loading])

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!form.title || !form.scheduledAt) { toast.error('Title and date are required'); return }
    setCreating(true)
    const res = await fetch('/api/reminders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, scheduledAt: new Date(form.scheduledAt).toISOString() }),
    })
    if (res.ok) {
      toast.success('Reminder created')
      setShowModal(false)
      setForm({ title: '', message: '', scheduledAt: '', type: 'FOLLOW_UP' })
      fetchReminders()
    } else {
      toast.error('Failed to create reminder')
    }
    setCreating(false)
  }

  async function deleteReminder(id: string) {
    // No delete API yet — stub
    setReminders(r => r.filter(x => x.id !== id))
    toast.success('Reminder dismissed')
  }

  const upcoming = reminders.filter(r => !r.isSent && !isOverdue(r.scheduledAt))
  const overdue = reminders.filter(r => !r.isSent && isOverdue(r.scheduledAt))
  const sent = reminders.filter(r => r.isSent)

  function Section({ title, items, color }: { title: string; items: ReminderWithApp[]; color?: string }) {
    if (items.length === 0) return null
    return (
      <div style={{ marginBottom: 28 }}>
        <h3 style={{ fontSize: 13, fontWeight: 700, color: color ?? '#8B949E', letterSpacing: '0.06em', textTransform: 'uppercase', margin: '0 0 12px' }}>{title} · {items.length}</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {items.map(r => (
            <div key={r.id} className="reminder-item glass" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16, opacity: 0 }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: `${TYPE_CONFIG[r.type].color}14`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Bell size={18} color={TYPE_CONFIG[r.type].color} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <p style={{ fontSize: 14, fontWeight: 600, color: '#E6EDF3', margin: 0 }}>{r.title}</p>
                  <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 999, background: `${TYPE_CONFIG[r.type].color}14`, color: TYPE_CONFIG[r.type].color, fontWeight: 700 }}>{TYPE_CONFIG[r.type].label}</span>
                  {r.isSent && <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 999, background: 'rgba(16,185,129,0.12)', color: '#10B981', fontWeight: 700 }}>SENT</span>}
                </div>
                {r.message && <p style={{ fontSize: 12, color: '#8B949E', margin: '4px 0 0' }}>{r.message}</p>}
                {r.application && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                    <Briefcase size={11} color="#8B949E" />
                    <span style={{ fontSize: 11, color: '#8B949E' }}>{r.application.companyName} · {r.application.jobTitle}</span>
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontSize: 12, color: isOverdue(r.scheduledAt) ? '#EF4444' : '#8B949E', margin: 0, fontWeight: 600 }}>
                    {formatRelativeDate(r.scheduledAt)}
                  </p>
                  <p style={{ fontSize: 11, color: '#484F58', margin: '2px 0 0' }}>{formatDate(r.scheduledAt, 'MMM d, h:mm a')}</p>
                </div>
                <button onClick={() => deleteReminder(r.id)} style={{ width: 32, height: 32, borderRadius: 8, background: 'transparent', border: '1px solid var(--border)', color: '#8B949E', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.15s' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = '#EF4444'; e.currentTarget.style.color = '#EF4444' }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = '#8B949E' }}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <TopNav title="Reminders" />

      <div style={{ flex: 1, padding: '24px 28px' }}>
        <PageHeader
          title="Reminders"
          description="Stay on top of follow-ups and interview prep"
          action={
            <button onClick={() => setShowModal(true)} className="btn btn-primary">
              <Plus size={16} /> Add Reminder
            </button>
          }
        />

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><LoadingSpinner size={28} /></div>
        ) : reminders.length === 0 ? (
          <EmptyState icon={Bell} title="No reminders yet" description="Create reminders to follow up on applications and prep for interviews." action={{ label: 'Add Reminder', onClick: () => setShowModal(true) }} />
        ) : (
          <div ref={listRef}>
            <Section title="Overdue" items={overdue} color="#EF4444" />
            <Section title="Upcoming" items={upcoming} color="#6366F1" />
            <Section title="Sent" items={sent} />
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: 24 }}>
          <div className="glass" style={{ width: '100%', maxWidth: 480, padding: 32 }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, fontFamily: 'Plus Jakarta Sans', color: '#E6EDF3', margin: '0 0 24px' }}>New Reminder</h2>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#8B949E', display: 'block', marginBottom: 6 }}>Title *</label>
                <input className="input-base" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Follow up with Stripe recruiter" required />
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#8B949E', display: 'block', marginBottom: 6 }}>Message</label>
                <textarea className="input-base" value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} placeholder="Optional note..." rows={2} style={{ resize: 'none' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, color: '#8B949E', display: 'block', marginBottom: 6 }}>Date & Time *</label>
                  <input className="input-base" type="datetime-local" value={form.scheduledAt} onChange={e => setForm(f => ({ ...f, scheduledAt: e.target.value }))} required />
                </div>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, color: '#8B949E', display: 'block', marginBottom: 6 }}>Type</label>
                  <select className="input-base" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value as ReminderType }))}>
                    <option value="FOLLOW_UP">Follow Up</option>
                    <option value="INTERVIEW_PREP">Interview Prep</option>
                    <option value="DEADLINE">Deadline</option>
                    <option value="CUSTOM">Custom</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                <button type="submit" className="btn btn-primary" disabled={creating} style={{ flex: 1 }}>
                  {creating ? <LoadingSpinner size={16} /> : <Bell size={16} />} Create Reminder
                </button>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-ghost" style={{ flex: 1 }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
