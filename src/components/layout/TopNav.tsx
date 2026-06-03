'use client'

import { Bell, Plus, Search } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export function TopNav({ title, breadcrumb }: { title: string; breadcrumb?: string }) {
  const router = useRouter()
  const [searchOpen, setSearchOpen] = useState(false)

  return (
    <header
      style={{
        height: 64,
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 24px',
        gap: 16,
        background: 'var(--bg-secondary)',
        position: 'sticky',
        top: 0,
        zIndex: 5,
      }}
    >
      {/* Title */}
      <div style={{ flex: 1 }}>
        {breadcrumb && <p style={{ fontSize: 12, color: '#8B949E', margin: 0 }}>{breadcrumb}</p>}
        <h2 style={{ fontSize: 18, fontWeight: 700, fontFamily: 'Plus Jakarta Sans, sans-serif', color: '#E6EDF3', margin: 0 }}>
          {title}
        </h2>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button
          onClick={() => setSearchOpen(s => !s)}
          style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--bg-tertiary)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#8B949E', transition: 'color 0.15s' }}
          onMouseEnter={e => (e.currentTarget.style.color = '#E6EDF3')}
          onMouseLeave={e => (e.currentTarget.style.color = '#8B949E')}
          data-tooltip="Search"
          aria-label="Search"
        >
          <Search size={16} />
        </button>

        <button
          style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--bg-tertiary)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#8B949E', position: 'relative', transition: 'color 0.15s' }}
          onMouseEnter={e => (e.currentTarget.style.color = '#E6EDF3')}
          onMouseLeave={e => (e.currentTarget.style.color = '#8B949E')}
          data-tooltip="Reminders"
          aria-label="Reminders"
          onClick={() => router.push('/reminders')}
        >
          <Bell size={16} />
        </button>

        <button
          onClick={() => router.push('/applications/new')}
          className="btn btn-primary"
          style={{ height: 36, padding: '0 14px', borderRadius: 10 }}
          aria-label="Add Application"
        >
          <Plus size={16} />
          Add Job
        </button>
      </div>
    </header>
  )
}
