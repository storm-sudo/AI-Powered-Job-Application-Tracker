'use client'

import { useState, useEffect } from 'react'
import { animate, stagger } from 'animejs'
import { TopNav } from '@/components/layout/TopNav'
import { PageHeader } from '@/components/shared/PageHeader'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import {
  Users,
  Activity,
  Cpu,
  DollarSign,
  UserCheck,
  Shield,
  BarChart3,
  Server
} from 'lucide-react'
import { toast } from 'sonner'
import { formatDate } from '@/lib/utils'

export default function AdminPage() {
  const [loading, setLoading] = useState(true)
  const [users, setUsers] = useState<any[]>([])
  const [usageStats, setUsageStats] = useState({
    totalCalls: 0,
    estimatedCost: 0,
    activeSessions: 0,
    successRate: 100,
  })

  useEffect(() => {
    // Simulated fetch of system usage and user listings
    setTimeout(() => {
      setUsers([
        { id: '1', name: 'Shahebaaz Sajid Kazi', email: 'shahebaaz.sajid@gmail.com', role: 'ADMIN', createdAt: new Date().toISOString() },
        { id: '2', name: 'John Doe', email: 'john@example.com', role: 'USER', createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() },
        { id: '3', name: 'Jane Smith', email: 'jane@example.com', role: 'USER', createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() },
      ])
      setUsageStats({
        totalCalls: 148,
        estimatedCost: 0.74,
        activeSessions: 4,
        successRate: 99.3,
      })
      setLoading(false)
    }, 450)
  }, [])

  async function handleToggleRole(userId: string, currentRole: string) {
    const nextRole = currentRole === 'ADMIN' ? 'USER' : 'ADMIN'
    toast.info(`Updating role for user to ${nextRole}...`)
    
    // Simulate role update
    setTimeout(() => {
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: nextRole } : u))
      toast.success('User role updated successfully!')
    }, 500)
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <TopNav title="Admin Panel" />
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <LoadingSpinner size={40} />
        </div>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <TopNav title="System Administrator Panel" />

      <div style={{ flex: 1, padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 24 }}>
        <PageHeader title="Admin Dashboard" description="Monitor system usage, AI tokens and user access rights" />

        {/* Stats cards grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20 }}>
          {[
            { label: 'Total Users', val: users.length, icon: Users, desc: 'Registered accounts' },
            { label: 'AI API Calls', val: usageStats.totalCalls, icon: Cpu, desc: 'Claude + OpenAI requests' },
            { label: 'Estimated AI Cost', val: `$${usageStats.estimatedCost.toFixed(2)}`, icon: DollarSign, desc: 'Based on token exchange rates' },
            { label: 'API Success Rate', val: `${usageStats.successRate}%`, icon: Activity, desc: 'No error responses logs' },
          ].map(c => (
            <div key={c.label} className="glass" style={{ padding: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: 13, color: '#8B949E', fontWeight: 600 }}>{c.label}</span>
                <p style={{ fontSize: 24, fontWeight: 800, margin: '6px 0 2px 0', color: '#E6EDF3' }}>{c.val}</p>
                <span style={{ fontSize: 11, color: '#8B949E' }}>{c.desc}</span>
              </div>
              <div style={{ width: 44, height: 44, borderRadius: 10, background: 'rgba(99,102,241,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6366F1' }}>
                <c.icon size={20} />
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'row', gap: 24, flexWrap: 'wrap' }}>
          
          {/* User Access Control Table */}
          <div className="glass" style={{ flex: '2 1 480px', padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Shield size={18} color="#6366F1" />
              <h3 style={{ fontSize: 16, fontWeight: 700, color: '#E6EDF3', margin: 0 }}>User Management</h3>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    <th style={{ padding: 12, textAlign: 'left', fontSize: 11, color: '#8B949E', textTransform: 'uppercase' }}>Name</th>
                    <th style={{ padding: 12, textAlign: 'left', fontSize: 11, color: '#8B949E', textTransform: 'uppercase' }}>Email</th>
                    <th style={{ padding: 12, textAlign: 'left', fontSize: 11, color: '#8B949E', textTransform: 'uppercase' }}>Role</th>
                    <th style={{ padding: 12, textAlign: 'left', fontSize: 11, color: '#8B949E', textTransform: 'uppercase' }}>Joined</th>
                    <th style={{ padding: 12, width: 100 }} />
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: 12, fontSize: 13, fontWeight: 600, color: '#E6EDF3' }}>{u.name}</td>
                      <td style={{ padding: 12, fontSize: 13, color: '#8B949E' }}>{u.email}</td>
                      <td style={{ padding: 12, fontSize: 13 }}>
                        <span style={{ fontSize: 11, background: u.role === 'ADMIN' ? 'rgba(99,102,241,0.15)' : 'rgba(255,255,255,0.05)', color: u.role === 'ADMIN' ? '#6366F1' : '#8B949E', padding: '2px 8px', borderRadius: 4, fontWeight: 600 }}>
                          {u.role}
                        </span>
                      </td>
                      <td style={{ padding: 12, fontSize: 12, color: '#8B949E' }}>{formatDate(u.createdAt, 'PP')}</td>
                      <td style={{ padding: 12, textAlign: 'right' }}>
                        <button
                          onClick={() => handleToggleRole(u.id, u.role)}
                          className="btn btn-ghost"
                          style={{ padding: '4px 10px', fontSize: 11, display: 'inline-flex', alignItems: 'center', gap: 4 }}
                        >
                          <UserCheck size={12} /> Toggle Role
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* System status logs */}
          <div className="glass" style={{ flex: '1 1 300px', padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Server size={18} color="#6366F1" />
              <h3 style={{ fontSize: 16, fontWeight: 700, color: '#E6EDF3', margin: 0 }}>System Logs</h3>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, background: 'var(--bg-tertiary)', border: '1px solid var(--border)', borderRadius: 8, padding: 12, maxHeight: 260, overflowY: 'auto', fontFamily: 'monospace', fontSize: 12 }}>
              {[
                { time: '12:04:12', msg: 'Cron task: Reminders scan complete (0 sent)' },
                { time: '12:00:00', msg: 'Cron schedule triggered send-reminders' },
                { time: '11:45:22', msg: 'AI Analyze successful for application_id=clx19438e' },
                { time: '11:44:11', msg: 'Resume parsed successfully key=resumes/demo/171_my_resume.pdf' },
                { time: '11:32:04', msg: 'User login success: shahebaaz.sajid@gmail.com' },
                { time: '11:15:30', msg: 'NextAuth session initialized' },
              ].map((log, index) => (
                <div key={index} style={{ color: '#8B949E' }}>
                  <span style={{ color: '#6366F1', marginRight: 8 }}>[{log.time}]</span>
                  <span style={{ color: '#E6EDF3' }}>{log.msg}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
