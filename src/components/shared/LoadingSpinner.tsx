export function LoadingSpinner({ size = 24, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      style={{ animation: 'spin 0.8s linear infinite' }}
    >
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      <circle cx="12" cy="12" r="9" stroke="rgba(99,102,241,0.2)" strokeWidth="2" />
      <path
        d="M12 3a9 9 0 0 1 9 9"
        stroke="#6366F1"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}
