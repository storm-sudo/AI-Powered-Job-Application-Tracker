'use client'

import { useState, useEffect } from 'react'
import { animate } from 'animejs'
import { TopNav } from '@/components/layout/TopNav'
import { PageHeader } from '@/components/shared/PageHeader'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import {
  User,
  Shield,
  Bell,
  Sliders,
  Save,
  Download,
  Trash2,
  Lock,
  Globe
} from 'lucide-react'
import { toast } from 'sonner'
import { signOut } from 'next-auth/react'

export default function SettingsPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [profile, setProfile] = useState({ name: '', email: '' })
  
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  })

  const [preferences, setPreferences] = useState({
    defaultCurrency: 'INR',
    emailOnReminders: true,
    emailOnWeeklySummary: false,
    rateLimitingWarnings: true,
  })

  useEffect(() => {
    // Simulated load from auth session
    setTimeout(() => {
      setProfile({
        name: 'Shahebaaz Sajid Kazi',
        email: 'shahebaaz.sajid@gmail.com',
      })
      setLoading(false)
    }, 400)
  }, [])

  async function handleProfileSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setTimeout(() => {
      setSaving(false)
      toast.success('Profile details updated!')
    }, 600)
  }

  async function handlePasswordSave(e: React.FormEvent) {
    e.preventDefault()
    if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
      toast.error('New passwords do not match')
      return
    }
    setSaving(true)
    setTimeout(() => {
      setSaving(false)
      setPasswordForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' })
      toast.success('Password updated successfully!')
    }, 800)
  }

  async function handlePreferencesSave() {
    setSaving(true)
    setTimeout(() => {
      setSaving(false)
      toast.success('Preferences saved successfully!')
    }, 500)
  }

  async function handleExportData() {
    try {
      const res = await fetch('/api/applications')
      if (res.ok) {
        const data = await res.json()
        const blob = new Blob([JSON.stringify(data.data, null, 2)], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'jobtracker_export.json'
        a.click()
        URL.revokeObjectURL(url)
        toast.success('Data exported successfully!')
      }
    } catch {
      toast.error('Failed to export data')
    }
  }

  async function handleDeleteAccount() {
    if (!confirm('WARNING: Are you sure you want to delete your account? This will permanently delete all your job applications, resumes, reminders, and history. This action is irreversible.')) return
    
    toast.info('Deleting account...')
    // Simulated deletion
    setTimeout(async () => {
      toast.success('Account deleted.')
      await signOut({ callbackUrl: '/' })
    }, 1500)
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <TopNav title="Settings" />
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <LoadingSpinner size={40} />
        </div>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <TopNav title="Account &amp; Preferences" />

      <div style={{ flex: 1, padding: '24px 28px', maxWidth: 900, width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 24 }}>
        <PageHeader title="Settings" description="Manage your user profile, configurations, and data exports" />

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }} className="settings-grid">
          
          {/* Column 1: Profile & Password */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            
            {/* Profile details */}
            <div className="glass" style={{ padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <User size={18} color="#6366F1" />
                <h3 style={{ fontSize: 16, fontWeight: 700, color: '#E6EDF3', margin: 0 }}>Profile Details</h3>
              </div>

              <form onSubmit={handleProfileSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#8B949E', display: 'block', marginBottom: 6 }}>Full Name</label>
                  <input type="text" value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} className="input-base" required />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#8B949E', display: 'block', marginBottom: 6 }}>Email Address</label>
                  <input type="email" value={profile.email} disabled className="input-base" style={{ opacity: 0.6, cursor: 'not-allowed' }} />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 6 }} disabled={saving}>
                  {saving ? <LoadingSpinner size={16} /> : <><Save size={14} /> Save Profile</>}
                </button>
              </form>
            </div>

            {/* Change Password */}
            <div className="glass" style={{ padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <Lock size={18} color="#6366F1" />
                <h3 style={{ fontSize: 16, fontWeight: 700, color: '#E6EDF3', margin: 0 }}>Update Password</h3>
              </div>

              <form onSubmit={handlePasswordSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#8B949E', display: 'block', marginBottom: 6 }}>Current Password</label>
                  <input type="password" value={passwordForm.currentPassword} onChange={e => setPasswordForm(p => ({ ...p, currentPassword: e.target.value }))} className="input-base" required />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#8B949E', display: 'block', marginBottom: 6 }}>New Password</label>
                  <input type="password" value={passwordForm.newPassword} onChange={e => setPasswordForm(p => ({ ...p, newPassword: e.target.value }))} className="input-base" required />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#8B949E', display: 'block', marginBottom: 6 }}>Confirm New Password</label>
                  <input type="password" value={passwordForm.confirmNewPassword} onChange={e => setPasswordForm(p => ({ ...p, confirmNewPassword: e.target.value }))} className="input-base" required />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 6 }} disabled={saving}>
                  {saving ? <LoadingSpinner size={16} /> : 'Change Password'}
                </button>
              </form>
            </div>
          </div>

          {/* Column 2: Preferences & Account Actions */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {/* Preferences details */}
            <div className="glass" style={{ padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <Sliders size={18} color="#6366F1" />
                <h3 style={{ fontSize: 16, fontWeight: 700, color: '#E6EDF3', margin: 0 }}>Application Preferences</h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#8B949E', display: 'block', marginBottom: 6 }}>Default Currency</label>
                  <select
                    value={preferences.defaultCurrency}
                    onChange={e => setPreferences(p => ({ ...p, defaultCurrency: e.target.value }))}
                    className="input-base"
                    style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}
                  >
                    <option>INR</option>
                    <option>USD</option>
                    <option>EUR</option>
                    <option>GBP</option>
                  </select>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                  <div>
                    <span style={{ fontSize: 14, fontWeight: 600, color: '#E6EDF3', display: 'block' }}>Email Reminders</span>
                    <span style={{ fontSize: 12, color: '#8B949E' }}>Receive follow-up and deadline alert emails</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.emailOnReminders}
                    onChange={e => setPreferences(p => ({ ...p, emailOnReminders: e.target.checked }))}
                    style={{ width: 18, height: 18, accentColor: '#6366F1', cursor: 'pointer' }}
                  />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                  <div>
                    <span style={{ fontSize: 14, fontWeight: 600, color: '#E6EDF3', display: 'block' }}>Weekly Summaries</span>
                    <span style={{ fontSize: 12, color: '#8B949E' }}>Subscribe to weekly job application digests</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.emailOnWeeklySummary}
                    onChange={e => setPreferences(p => ({ ...p, emailOnWeeklySummary: e.target.checked }))}
                    style={{ width: 18, height: 18, accentColor: '#6366F1', cursor: 'pointer' }}
                  />
                </div>

                <button onClick={handlePreferencesSave} className="btn btn-primary" style={{ width: '100%', marginTop: 6 }}>
                  Save Preferences
                </button>
              </div>
            </div>

            {/* Account Actions / Data export */}
            <div className="glass" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Shield size={18} color="#EF4444" />
                <h3 style={{ fontSize: 16, fontWeight: 700, color: '#E6EDF3', margin: 0 }}>Privacy &amp; Data Control</h3>
              </div>

              <div>
                <h4 style={{ fontSize: 14, fontWeight: 600, color: '#E6EDF3', margin: '0 0 6px' }}>Export Application Data</h4>
                <p style={{ fontSize: 12, color: '#8B949E', margin: '0 0 12px' }}>Download your entire database records of applications, timeline history, and AI metrics in a structured JSON backup.</p>
                <button onClick={handleExportData} className="btn btn-ghost" style={{ display: 'inline-flex', gap: 6, width: '100%' }}>
                  <Download size={14} /> Export Backup File
                </button>
              </div>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16 }}>
                <h4 style={{ fontSize: 14, fontWeight: 600, color: '#EF4444', margin: '0 0 6px' }}>Delete My Account</h4>
                <p style={{ fontSize: 12, color: '#8B949E', margin: '0 0 12px' }}>Remove your account and delete all data permanently. This cannot be undone.</p>
                <button onClick={handleDeleteAccount} className="btn btn-danger" style={{ display: 'inline-flex', gap: 6, width: '100%' }}>
                  <Trash2 size={14} /> Delete Account
                </button>
              </div>
            </div>

          </div>

        </div>
      </div>
    </div>
  )
}
