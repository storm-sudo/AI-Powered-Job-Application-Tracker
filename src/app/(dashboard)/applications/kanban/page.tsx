'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { animate, stagger } from 'animejs'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
  type UniqueIdentifier,
} from '@dnd-kit/core'
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { TopNav } from '@/components/layout/TopNav'
import { FitScoreRing } from '@/components/applications/FitScoreRing'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { formatDate } from '@/lib/utils'
import { STATUS_CONFIG } from '@/types'
import type { ApplicationSummary } from '@/types'
import type { ApplicationStatus } from '@prisma/client'
import { toast } from 'sonner'

const KANBAN_COLUMNS: ApplicationStatus[] = [
  'SAVED', 'APPLIED', 'SCREENING', 'INTERVIEW', 'OFFER', 'ACCEPTED'
]
const CLOSED_COLUMNS: ApplicationStatus[] = ['REJECTED', 'WITHDRAWN', 'GHOSTED']

function KanbanCard({ app, isDragging }: { app: ApplicationSummary; isDragging?: boolean }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging: isThisDragging } = useSortable({ id: app.id })

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isThisDragging ? 0.4 : 1,
    cursor: 'grab',
  }

  const cardContent = (
    <div
      style={{
        background: 'var(--bg-tertiary)',
        border: '1px solid var(--border)',
        borderRadius: 12,
        padding: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        boxShadow: isDragging ? '0 16px 40px rgba(0,0,0,0.5)' : 'none',
        transform: isDragging ? 'rotate(2deg) scale(1.02)' : 'none',
        transition: 'box-shadow 0.2s, transform 0.2s',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(99,102,241,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: '#6366F1', flexShrink: 0 }}>
          {app.companyName[0]}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontSize: 13, fontWeight: 700, color: '#E6EDF3', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{app.companyName}</p>
          <p style={{ fontSize: 11, color: '#8B949E', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{app.jobTitle}</p>
        </div>
        {app.fitScore != null && <FitScoreRing score={app.fitScore} size={36} strokeWidth={3} showLabel={false} animate={false} />}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 11, color: '#8B949E' }}>
          {app.appliedDate ? formatDate(app.appliedDate, 'MMM d') : 'Not applied'}
        </span>
        {app.locationType && (
          <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 999, background: 'rgba(99,102,241,0.1)', color: '#6366F1', fontWeight: 600, letterSpacing: '0.03em' }}>
            {app.locationType}
          </span>
        )}
      </div>
    </div>
  )

  if (isDragging) return cardContent

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      {cardContent}
    </div>
  )
}

function KanbanColumn({
  status, apps, onCardClick,
}: {
  status: ApplicationStatus
  apps: ApplicationSummary[]
  onCardClick: (id: string) => void
}) {
  const config = STATUS_CONFIG[status]
  const columnRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (columnRef.current) {
      animate(columnRef.current, { opacity: [0, 1], translateY: [16, 0], duration: 400, ease: 'outQuart' })
    }
  }, [])

  return (
    <div
      ref={columnRef}
      style={{
        minWidth: 240,
        maxWidth: 260,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        opacity: 0,
      }}
    >
      {/* Column Header */}
      <div style={{
        padding: '10px 14px', borderRadius: 10,
        background: `${config?.dot}12`,
        border: `1px solid ${config?.dot}22`,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: config?.dot }} />
          <span style={{ fontSize: 13, fontWeight: 700, color: '#E6EDF3' }}>{config?.label}</span>
        </div>
        <span style={{ fontSize: 12, fontWeight: 700, color: config?.dot, background: `${config?.dot}18`, padding: '2px 8px', borderRadius: 999 }}>{apps.length}</span>
      </div>

      {/* Cards */}
      <SortableContext items={apps.map(a => a.id)} strategy={verticalListSortingStrategy}>
        <div
          style={{
            display: 'flex', flexDirection: 'column', gap: 8,
            minHeight: 80,
            padding: '4px 0',
          }}
          onClick={e => {
            const target = e.target as HTMLElement
            const card = target.closest('[data-card-id]')
            if (card) onCardClick(card.getAttribute('data-card-id')!)
          }}
        >
          {apps.map(app => (
            <div key={app.id} data-card-id={app.id}>
              <KanbanCard app={app} />
            </div>
          ))}
          {apps.length === 0 && (
            <div style={{ padding: '20px 0', textAlign: 'center', color: '#484F58', fontSize: 12, border: '2px dashed rgba(240,246,252,0.06)', borderRadius: 10 }}>
              Drop here
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  )
}

export default function KanbanPage() {
  const [applications, setApplications] = useState<ApplicationSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [activeId, setActiveId] = useState<UniqueIdentifier | null>(null)
  const [showClosed, setShowClosed] = useState(false)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  )

  const fetchAll = useCallback(async () => {
    const [active, archived] = await Promise.all([
      fetch('/api/applications?pageSize=200&isArchived=false').then(r => r.json()),
      showClosed ? fetch('/api/applications?pageSize=200&status=REJECTED&status=WITHDRAWN&status=GHOSTED').then(r => r.json()) : Promise.resolve({ data: [] }),
    ])
    setApplications([...(active.data ?? []), ...(archived.data ?? [])])
    setLoading(false)
  }, [showClosed])

  useEffect(() => { fetchAll() }, [fetchAll])

  const grouped = (columns: ApplicationStatus[]) =>
    columns.reduce((acc, status) => {
      acc[status] = applications.filter(a => a.status === status)
      return acc
    }, {} as Record<string, ApplicationSummary[]>)

  const activeApp = applications.find(a => a.id === activeId)

  function handleDragStart({ active }: DragStartEvent) {
    setActiveId(active.id)
  }

  async function handleDragEnd({ active, over }: DragEndEvent) {
    setActiveId(null)
    if (!over || active.id === over.id) return

    // Determine target column — over.id could be a card id or column status
    const targetApp = applications.find(a => a.id === over.id)
    const targetStatus = targetApp?.status ?? (over.id as ApplicationStatus)

    const sourceApp = applications.find(a => a.id === active.id)
    if (!sourceApp || sourceApp.status === targetStatus) return

    // Optimistic update
    setApplications(prev => prev.map(a => a.id === active.id ? { ...a, status: targetStatus } : a))

    const res = await fetch(`/api/applications/${active.id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: targetStatus }),
    })

    if (!res.ok) {
      toast.error('Failed to update status')
      fetchAll() // revert
    } else {
      toast.success(`Moved to ${STATUS_CONFIG[targetStatus]?.label}`)
    }
  }

  const cols = grouped(KANBAN_COLUMNS)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <TopNav title="Kanban Board" breadcrumb="Applications" />

      <div style={{ flex: 1, padding: '20px 20px', overflowX: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, fontFamily: 'Plus Jakarta Sans', color: '#E6EDF3', margin: 0 }}>
            {applications.length} applications across {KANBAN_COLUMNS.length} stages
          </h2>
          <button
            onClick={() => setShowClosed(s => !s)}
            className={showClosed ? 'btn btn-primary' : 'btn btn-ghost'}
            style={{ fontSize: 13, padding: '6px 14px' }}
          >
            {showClosed ? 'Hide Closed' : 'Show Closed'}
          </button>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 64 }}><LoadingSpinner size={32} /></div>
        ) : (
          <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              {KANBAN_COLUMNS.map(status => (
                <KanbanColumn
                  key={status}
                  status={status}
                  apps={cols[status] ?? []}
                  onCardClick={id => window.location.href = `/applications/${id}`}
                />
              ))}

              {showClosed && (
                <>
                  <div style={{ width: 1, background: 'var(--border)', alignSelf: 'stretch', margin: '0 4px' }} />
                  {CLOSED_COLUMNS.map(status => (
                    <KanbanColumn
                      key={status}
                      status={status}
                      apps={grouped(CLOSED_COLUMNS)[status] ?? []}
                      onCardClick={id => window.location.href = `/applications/${id}`}
                    />
                  ))}
                </>
              )}
            </div>

            <DragOverlay>
              {activeApp ? <KanbanCard app={activeApp} isDragging /> : null}
            </DragOverlay>
          </DndContext>
        )}
      </div>
    </div>
  )
}
