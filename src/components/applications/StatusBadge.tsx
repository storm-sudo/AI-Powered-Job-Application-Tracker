import { STATUS_CONFIG } from '@/types'
import type { ApplicationStatus } from '@prisma/client'

export function StatusBadge({ status, size = 'md' }: { status: ApplicationStatus; size?: 'sm' | 'md' | 'lg' }) {
  const config = STATUS_CONFIG[status]
  const sizes = { sm: { fontSize: 11, padding: '2px 8px' }, md: { fontSize: 12, padding: '4px 10px' }, lg: { fontSize: 13, padding: '5px 12px' } }
  const s = sizes[size]

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        fontSize: s.fontSize,
        fontWeight: 600,
        padding: s.padding,
        borderRadius: 999,
        letterSpacing: '0.02em',
      }}
      className={`status-${status}`}
    >
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: config?.dot, flexShrink: 0 }} />
      {config?.label ?? status}
    </span>
  )
}
