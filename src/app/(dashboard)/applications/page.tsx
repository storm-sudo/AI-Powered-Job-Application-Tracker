'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { animate, stagger } from 'animejs'
import { useRouter } from 'next/navigation'
import { Briefcase, Search, Filter, Plus, Star, Archive, Trash2, Download, ChevronUp, ChevronDown } from 'lucide-react'
import { TopNav } from '@/components/layout/TopNav'
import { StatusBadge } from '@/components/applications/StatusBadge'
import { FitScoreRing } from '@/components/applications/FitScoreRing'
import { EmptyState } from '@/components/shared/EmptyState'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { PageHeader } from '@/components/shared/PageHeader'
import { formatDate, formatRelativeDate } from '@/lib/utils'
import { useDebounce } from '@/hooks/useDebounce'
import type { ApplicationSummary } from '@/types'
import type { ApplicationStatus } from '@prisma/client'

const STATUS_OPTIONS: ApplicationStatus[] = ['SAVED','APPLIED','SCREENING','INTERVIEW','OFFER','ACCEPTED','REJECTED','WITHDRAWN','GHOSTED']

export default function ApplicationsPage() {
  const router = useRouter()
  const rowsRef = useRef<HTMLTableSectionElement>(null)
  const [applications, setApplications] = useState<ApplicationSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [selectedStatuses, setSelectedStatuses] = useState<ApplicationStatus[]>([])
  const [sortField, setSortField] = useState<string>('createdAt')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [showArchived, setShowArchived] = useState(false)
  const debouncedSearch = useDebounce(search, 350)
  const PAGE_SIZE = 20

  const fetchApplications = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (debouncedSearch) params.set('search', debouncedSearch)
    selectedStatuses.forEach(s => params.append('status', s))
    params.set('page', String(page))
    params.set('pageSize', String(PAGE_SIZE))
    params.set('sortField', sortField)
    params.set('sortOrder', sortOrder)
    if (showArchived) params.set('isArchived', 'true')

    const res = await fetch(`/api/applications?${params}`)
    const data = await res.json()
    setApplications(data.data ?? [])
    setTotal(data.meta?.total ?? 0)
    setLoading(false)
  }, [debouncedSearch, selectedStatuses, page, sortField, sortOrder, showArchived])

  useEffect(() => { fetchApplications() }, [fetchApplications])

  useEffect(() => {
    if (!loading && rowsRef.current) {
      const rows = rowsRef.current.querySelectorAll('tr')
      if (rows.length > 0) {
        animate(rows, {
          opacity: [0, 1],
          translateX: [-8, 0],
          delay: stagger(30),
          duration: 300,
          ease: 'outQuart',
        })
      }
    }
  }, [loading, applications])

  function handleSort(field: string) {
    if (sortField === field) setSortOrder(o => o === 'asc' ? 'desc' : 'asc')
    else { setSortField(field); setSortOrder('desc') }
  }

  function toggleStatus(s: ApplicationStatus) {
    setSelectedStatuses(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s])
    setPage(1)
  }

  function toggleSelect(id: string) {
    setSelected(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  function selectAll() {
    if (selected.size === applications.length) setSelected(new Set())
    else setSelected(new Set(applications.map(a => a.id)))
  }

  async function bulkDelete() {
    if (!confirm(`Delete ${selected.size} application(s)?`)) return
    await Promise.all([...selected].map(id => fetch(`/api/applications/${id}`, { method: 'DELETE' })))
    setSelected(new Set())
    fetchApplications()
  }

  function exportCsv() {
    const rows = applications.map(a => [
      a.companyName, a.jobTitle, a.status, a.fitScore ?? '', formatDate(a.appliedDate), a.source ?? '', a.location ?? ''
    ])
    const csv = ['Company,Role,Status,Fit Score,Applied Date,Source,Location', ...rows.map(r => r.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'applications.csv'; a.click()
    URL.revokeObjectURL(url)
  }

  const SortIcon = ({ field }: { field: string }) => {
    if (sortField !== field) return <ChevronDown size={12} style={{ opacity: 0.3 }} />
    return sortOrder === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />
  }

  const totalPages = Math.ceil(total / PAGE_SIZE)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <TopNav title="Applications" />

      <div style={{ flex: 1, padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <PageHeader
          title="All Applications"
          description={`${total} total application${total !== 1 ? 's' : ''}`}
          action={
            <button onClick={() => router.push('/applications/new')} className="btn btn-primary">
              <Plus size={16} /> Add Application
            </button>
          }
        />

        {/* Filters bar */}
        <div className="glass" style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#8B949E' }} />
            <input
              type="text"
              placeholder="Search company or role..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1) }}
              className="input-base"
              style={{ paddingLeft: 36 }}
            />
          </div>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {STATUS_OPTIONS.map(s => (
              <button
                key={s}
                onClick={() => toggleStatus(s)}
                style={{
                  padding: '4px 12px', borderRadius: 999, fontSize: 12, fontWeight: 600, cursor: 'pointer', border: 'none',
                  background: selectedStatuses.includes(s) ? '#6366F1' : 'rgba(99,102,241,0.1)',
                  color: selectedStatuses.includes(s) ? 'white' : '#8B949E',
                  transition: 'all 0.15s',
                }}
              >
                {s.charAt(0) + s.slice(1).toLowerCase()}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowArchived(a => !a)}
            className={showArchived ? 'btn btn-primary' : 'btn btn-ghost'}
            style={{ padding: '6px 12px', fontSize: 13 }}
          >
            <Archive size={14} /> Archived
          </button>

          <button onClick={exportCsv} className="btn btn-ghost" style={{ padding: '6px 12px', fontSize: 13 }}>
            <Download size={14} /> Export
          </button>
        </div>

        {/* Bulk actions */}
        {selected.size > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', background: 'rgba(99,102,241,0.1)', borderRadius: 10, border: '1px solid rgba(99,102,241,0.2)' }}>
            <span style={{ fontSize: 13, color: '#6366F1', fontWeight: 600 }}>{selected.size} selected</span>
            <button onClick={bulkDelete} className="btn btn-danger" style={{ padding: '5px 12px', fontSize: 13 }}>
              <Trash2 size={14} /> Delete Selected
            </button>
            <button onClick={() => setSelected(new Set())} className="btn btn-ghost" style={{ padding: '5px 12px', fontSize: 13 }}>
              Clear
            </button>
          </div>
        )}

        {/* Table */}
        <div className="glass" style={{ overflow: 'auto', flex: 1 }}>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 64 }}>
              <LoadingSpinner size={32} />
            </div>
          ) : applications.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="No applications yet"
              description="Start tracking your job search by adding your first application."
              action={{ label: 'Add Application', onClick: () => router.push('/applications/new') }}
            />
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  <th style={{ padding: '12px 16px', width: 40 }}>
                    <input type="checkbox" checked={selected.size === applications.length && applications.length > 0} onChange={selectAll} style={{ cursor: 'pointer', accentColor: '#6366F1' }} />
                  </th>
                  {[
                    { label: 'Company', field: 'companyName' },
                    { label: 'Role', field: 'jobTitle' },
                    { label: 'Status', field: 'status' },
                    { label: 'Fit', field: 'fitScore' },
                    { label: 'Applied', field: 'appliedDate' },
                    { label: 'Source', field: null },
                  ].map(col => (
                    <th
                      key={col.label}
                      onClick={() => col.field && handleSort(col.field)}
                      style={{ padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: '#8B949E', letterSpacing: '0.05em', textTransform: 'uppercase', cursor: col.field ? 'pointer' : 'default', whiteSpace: 'nowrap', userSelect: 'none' }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        {col.label}
                        {col.field && <SortIcon field={col.field} />}
                      </span>
                    </th>
                  ))}
                  <th style={{ padding: '12px 16px', width: 80 }} />
                </tr>
              </thead>
              <tbody ref={rowsRef}>
                {applications.map(app => (
                  <tr
                    key={app.id}
                    onClick={() => router.push(`/applications/${app.id}`)}
                    style={{
                      borderBottom: '1px solid var(--border)', cursor: 'pointer',
                      background: selected.has(app.id) ? 'rgba(99,102,241,0.05)' : 'transparent',
                      transition: 'background 0.15s',
                    }}
                    onMouseEnter={e => { if (!selected.has(app.id)) e.currentTarget.style.background = 'rgba(240,246,252,0.03)' }}
                    onMouseLeave={e => { if (!selected.has(app.id)) e.currentTarget.style.background = 'transparent' }}
                  >
                    <td style={{ padding: '14px 16px' }} onClick={e => { e.stopPropagation(); toggleSelect(app.id) }}>
                      <input type="checkbox" checked={selected.has(app.id)} onChange={() => toggleSelect(app.id)} style={{ cursor: 'pointer', accentColor: '#6366F1' }} />
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(99,102,241,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: '#6366F1', flexShrink: 0 }}>
                          {app.companyName[0]}
                        </div>
                        <div>
                          <p style={{ fontSize: 14, fontWeight: 600, color: '#E6EDF3', margin: 0 }}>{app.companyName}</p>
                          {app.location && <p style={{ fontSize: 12, color: '#8B949E', margin: 0 }}>{app.location}</p>}
                        </div>
                        {app.isFavorite && <Star size={14} color="#F59E0B" fill="#F59E0B" />}
                      </div>
                    </td>
                    <td style={{ padding: '14px 16px', fontSize: 14, color: '#E6EDF3', maxWidth: 200 }}>
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>{app.jobTitle}</span>
                    </td>
                    <td style={{ padding: '14px 16px' }}><StatusBadge status={app.status} /></td>
                    <td style={{ padding: '14px 16px' }}>
                      {app.fitScore != null ? <FitScoreRing score={app.fitScore} size={44} strokeWidth={4} showLabel={false} /> : <span style={{ fontSize: 12, color: '#8B949E' }}>—</span>}
                    </td>
                    <td style={{ padding: '14px 16px', fontSize: 13, color: '#8B949E', whiteSpace: 'nowrap' }}>
                      {app.appliedDate ? formatDate(app.appliedDate) : <span style={{ color: '#484F58' }}>Not set</span>}
                    </td>
                    <td style={{ padding: '14px 16px', fontSize: 13, color: '#8B949E' }}>{app.source ?? '—'}</td>
                    <td style={{ padding: '14px 16px' }} onClick={e => e.stopPropagation()}>
                      <button
                        onClick={() => router.push(`/applications/${app.id}/edit`)}
                        style={{ padding: '5px 10px', borderRadius: 6, background: 'transparent', border: '1px solid var(--border)', color: '#8B949E', fontSize: 12, cursor: 'pointer' }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = '#6366F1'; e.currentTarget.style.color = '#6366F1' }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = '#8B949E' }}
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0' }}>
            <span style={{ fontSize: 13, color: '#8B949E' }}>Page {page} of {totalPages} · {total} results</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn btn-ghost" style={{ padding: '6px 14px', fontSize: 13 }}>Previous</button>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn btn-ghost" style={{ padding: '6px 14px', fontSize: 13 }}>Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
