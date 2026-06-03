import { type LucideIcon } from 'lucide-react'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  action?: { label: string; onClick: () => void }
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '64px 24px',
        textAlign: 'center',
        gap: '16px',
      }}
    >
      <div
        style={{
          width: 64,
          height: 64,
          borderRadius: '50%',
          background: 'rgba(99,102,241,0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 8,
        }}
      >
        <Icon size={28} color="#6366F1" />
      </div>
      <h3 style={{ fontSize: 18, fontWeight: 700, color: '#E6EDF3', margin: 0 }}>{title}</h3>
      <p style={{ fontSize: 14, color: '#8B949E', maxWidth: 320, lineHeight: 1.6, margin: 0 }}>{description}</p>
      {action && (
        <button
          onClick={action.onClick}
          className="btn btn-primary"
          style={{ marginTop: 8 }}
        >
          {action.label}
        </button>
      )}
    </div>
  )
}
