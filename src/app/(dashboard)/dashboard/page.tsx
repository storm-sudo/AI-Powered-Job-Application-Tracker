'use client'

import { useEffect, useRef, useState } from 'react'
import { animate, stagger } from 'animejs'
import { Briefcase, TrendingUp, Target, Calendar, ArrowUp, ArrowDown, Minus } from 'lucide-react'
import { TopNav } from '@/components/layout/TopNav'
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  BarChart, Bar
} from 'recharts'

const STATUS_DATA = [
  { name: 'Saved', value: 8, color: '#6B7280' },
  { name: 'Applied', value: 24, color: '#3B82F6' },
  { name: 'Screening', value: 7, color: '#F59E0B' },
  { name: 'Interview', value: 5, color: '#F97316' },
  { name: 'Offer', value: 2, color: '#10B981' },
  { name: 'Rejected', value: 12, color: '#EF4444' },
  { name: 'Ghosted', value: 4, color: '#8B5CF6' },
]

const TIMELINE_DATA = [
  { date: 'May 3', count: 2 }, { date: 'May 5', count: 4 }, { date: 'May 8', count: 3 },
  { date: 'May 10', count: 6 }, { date: 'May 13', count: 2 }, { date: 'May 15', count: 5 },
  { date: 'May 18', count: 7 }, { date: 'May 20', count: 4 }, { date: 'May 23', count: 8 },
  { date: 'May 26', count: 5 }, { date: 'May 29', count: 9 }, { date: 'Jun 1', count: 6 },
]

const FIT_SCORE_DATA = [
  { range: '0-20', count: 2 }, { range: '21-40', count: 5 }, { range: '41-60', count: 11 },
  { range: '61-80', count: 18 }, { range: '81-100', count: 9 },
]

const RECENT_ACTIVITY = [
  { company: 'Stripe', role: 'Senior Full Stack Engineer', from: 'APPLIED', to: 'SCREENING', time: '2 hours ago' },
  { company: 'Vercel', role: 'Staff Engineer', from: 'SAVED', to: 'APPLIED', time: '5 hours ago' },
  { company: 'Linear', role: 'Frontend Engineer', from: 'SCREENING', to: 'INTERVIEW', time: '1 day ago' },
  { company: 'Notion', role: 'Backend Engineer', from: 'APPLIED', to: 'REJECTED', time: '2 days ago' },
  { company: 'Figma', role: 'Platform Engineer', from: 'INTERVIEW', to: 'OFFER', time: '3 days ago' },
]

const STATUS_COLORS: Record<string, string> = {
  SAVED: '#6B7280', APPLIED: '#3B82F6', SCREENING: '#F59E0B', INTERVIEW: '#F97316',
  OFFER: '#10B981', ACCEPTED: '#059669', REJECTED: '#EF4444', WITHDRAWN: '#94A3B8', GHOSTED: '#8B5CF6',
}

interface StatCardProps {
  icon: React.ElementType
  label: string
  value: string | number
  change?: number
  color: string
  delay: number
}

function StatCard({ icon: Icon, label, value, change, color, delay }: StatCardProps) {
  const ref = useRef<HTMLDivElement>(null)

  const ChangeIcon = change === undefined ? Minus : change > 0 ? ArrowUp : ArrowDown
  const changeColor = change === undefined ? '#8B949E' : change > 0 ? '#10B981' : '#EF4444'

  return (
    <div
      ref={ref}
      className="glass glass-hover"
      style={{ padding: 24, opacity: 0 }}
      data-delay={delay}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <p style={{ fontSize: 13, color: '#8B949E', margin: 0, fontWeight: 500 }}>{label}</p>
          <p style={{ fontSize: 32, fontWeight: 800, fontFamily: 'Plus Jakarta Sans', color: '#E6EDF3', margin: '8px 0 0', letterSpacing: '-0.02em' }}>
            {value}
          </p>
          {change !== undefined && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 6, fontSize: 12, color: changeColor, fontWeight: 600 }}>
              <ChangeIcon size={12} />
              {Math.abs(change)}% from last week
            </div>
          )}
        </div>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={20} color={color} />
        </div>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const statsRef = useRef<HTMLDivElement>(null)
  const chartsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (statsRef.current) {
      animate(statsRef.current.querySelectorAll('.glass'), {
        opacity: [0, 1],
        translateY: [24, 0],
        delay: stagger(100, { start: 100 }),
        duration: 600,
        ease: 'outQuart',
      })
    }
    if (chartsRef.current) {
      animate(chartsRef.current.querySelectorAll('.chart-card'), {
        opacity: [0, 1],
        translateY: [24, 0],
        delay: stagger(80, { start: 400 }),
        duration: 600,
        ease: 'outQuart',
      })
    }
  }, [])

  const STATS = [
    { icon: Briefcase, label: 'Total Applications', value: 62, change: 18, color: '#6366F1' },
    { icon: TrendingUp, label: 'Active Applications', value: 36, change: 12, color: '#10B981' },
    { icon: Target, label: 'Avg Fit Score', value: '74%', change: 5, color: '#F59E0B' },
    { icon: Calendar, label: 'Interviews Scheduled', value: 3, change: -1, color: '#F97316' },
  ]

  const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) => {
    if (active && payload?.length) {
      return (
        <div style={{ background: '#1C2128', border: '1px solid rgba(240,246,252,0.1)', borderRadius: 8, padding: '8px 14px', fontSize: 13 }}>
          <p style={{ color: '#8B949E', margin: 0 }}>{label}</p>
          <p style={{ color: '#6366F1', fontWeight: 700, margin: '2px 0 0' }}>{payload[0].value} apps</p>
        </div>
      )
    }
    return null
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <TopNav title="Dashboard" breadcrumb="Overview" />

      <div style={{ flex: 1, padding: '28px 28px', overflowY: 'auto' }}>
        {/* Stat Cards */}
        <div ref={statsRef} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 28 }}>
          {STATS.map((s, i) => <StatCard key={s.label} {...s} delay={i * 100} />)}
        </div>

        {/* Charts Row */}
        <div ref={chartsRef} style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 16, marginBottom: 16 }}>
          {/* Status Donut */}
          <div className="chart-card glass" style={{ padding: 24, opacity: 0 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: '#E6EDF3', margin: '0 0 20px', fontFamily: 'Plus Jakarta Sans' }}>By Status</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={STATUS_DATA} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                  {STATUS_DATA.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                </Pie>
                <Tooltip
                  contentStyle={{ background: '#1C2128', border: '1px solid rgba(240,246,252,0.1)', borderRadius: 8, fontSize: 13 }}
                  labelStyle={{ color: '#8B949E' }}
                  itemStyle={{ color: '#E6EDF3' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 12px', marginTop: 8 }}>
              {STATUS_DATA.map(d => (
                <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: d.color, flexShrink: 0 }} />
                  <span style={{ color: '#8B949E' }}>{d.name}</span>
                  <span style={{ color: '#E6EDF3', fontWeight: 600 }}>{d.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Timeline */}
          <div className="chart-card glass" style={{ padding: 24, opacity: 0 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: '#E6EDF3', margin: '0 0 20px', fontFamily: 'Plus Jakarta Sans' }}>Applications Over Time</h3>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={TIMELINE_DATA}>
                <defs>
                  <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(240,246,252,0.06)" />
                <XAxis dataKey="date" tick={{ fill: '#8B949E', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#8B949E', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="count" stroke="#6366F1" strokeWidth={2} fill="url(#grad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bottom Row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          {/* Fit Score Distribution */}
          <div className="chart-card glass" style={{ padding: 24, opacity: 0 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: '#E6EDF3', margin: '0 0 20px', fontFamily: 'Plus Jakarta Sans' }}>Fit Score Distribution</h3>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={FIT_SCORE_DATA} barCategoryGap="20%">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(240,246,252,0.06)" vertical={false} />
                <XAxis dataKey="range" tick={{ fill: '#8B949E', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#8B949E', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: '#1C2128', border: '1px solid rgba(240,246,252,0.1)', borderRadius: 8, fontSize: 13 }} />
                <Bar dataKey="count" fill="#6366F1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Recent Activity */}
          <div className="chart-card glass" style={{ padding: 24, opacity: 0 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: '#E6EDF3', margin: '0 0 16px', fontFamily: 'Plus Jakarta Sans' }}>Recent Activity</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {RECENT_ACTIVITY.map((a, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(99,102,241,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: '#6366F1', flexShrink: 0 }}>
                    {a.company[0]}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 13, fontWeight: 600, color: '#E6EDF3', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.company} · {a.role}</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                      <span style={{ fontSize: 11, color: STATUS_COLORS[a.from], fontWeight: 600 }}>{a.from}</span>
                      <span style={{ fontSize: 11, color: '#8B949E' }}>→</span>
                      <span style={{ fontSize: 11, color: STATUS_COLORS[a.to], fontWeight: 600 }}>{a.to}</span>
                    </div>
                  </div>
                  <span style={{ fontSize: 11, color: '#8B949E', flexShrink: 0 }}>{a.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
