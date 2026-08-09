import type { ReactNode } from 'react'

type StatusVariant = 'success' | 'warning' | 'danger' | 'neutral'

const VARIANT_STYLES: Record<StatusVariant, { bg: string; color: string }> = {
  success: { bg: 'var(--color-primary-soft)', color: 'var(--color-success)' },
  warning: { bg: '#fff7e6', color: 'var(--color-warning)' },
  danger: { bg: '#fff2e8', color: 'var(--color-danger)' },
  neutral: { bg: 'var(--color-bg)', color: 'var(--color-text-secondary)' },
}

interface StatusBadgeProps {
  variant?: StatusVariant
  children: ReactNode
}

export function StatusBadge({ variant = 'neutral', children }: StatusBadgeProps) {
  const { bg, color } = VARIANT_STYLES[variant]
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '2px 8px',
        borderRadius: 4,
        fontSize: 12,
        fontWeight: 500,
        lineHeight: '20px',
        background: bg,
        color,
      }}
    >
      {children}
    </span>
  )
}

export function scoreVariant(score: number): StatusVariant {
  if (score >= 80) return 'success'
  if (score >= 60) return 'warning'
  return 'danger'
}
