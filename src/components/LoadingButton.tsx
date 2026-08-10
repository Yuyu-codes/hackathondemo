import type { ReactNode } from 'react'

interface LoadingButtonProps {
  loading?: boolean
  disabled?: boolean
  onClick?: () => void
  children: ReactNode
  type?: 'button' | 'submit'
}

export function LoadingButton({
  loading = false,
  disabled = false,
  onClick,
  children,
  type = 'button',
}: LoadingButtonProps) {
  const isDisabled = disabled || loading

  return (
    <button
      type={type}
      disabled={isDisabled}
      onClick={onClick}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        padding: '10px 16px',
        border: 'none',
        borderRadius: 12,
        fontSize: 13,
        fontWeight: 700,
        background: isDisabled ? 'var(--color-border)' : 'var(--color-primary)',
        color: isDisabled ? 'var(--color-text-secondary)' : '#fff',
        cursor: isDisabled ? 'not-allowed' : 'pointer',
        boxShadow: isDisabled ? 'none' : '0 6px 14px #e8784a40',
        transition: 'background 0.15s ease, box-shadow 0.15s ease',
      }}
    >
      {loading && (
        <span
          aria-hidden
          style={{
            width: 14,
            height: 14,
            border: '2px solid rgba(255,255,255,0.35)',
            borderTopColor: '#fff',
            borderRadius: '50%',
            animation: 'spin 0.6s linear infinite',
          }}
        />
      )}
      {loading ? '处理中…' : children}
    </button>
  )
}
