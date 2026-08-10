import type { ReactNode } from 'react'

type StatusVariant = 'success' | 'warning' | 'danger' | 'neutral'

const VARIANT_STYLES: Record<StatusVariant, { bg: string; color: string }> = {
  success: { bg: 'var(--color-success-soft)', color: 'var(--color-success)' },
  warning: { bg: 'var(--color-warning-soft)', color: 'var(--color-warning)' },
  danger: { bg: '#fef2f2', color: 'var(--color-danger)' },
  neutral: { bg: 'var(--color-primary-soft)', color: 'var(--color-text-muted)' },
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
        padding: '2px 10px',
        borderRadius: 'var(--radius-pill)',
        fontSize: 12,
        fontWeight: 600,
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
