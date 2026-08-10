import { NavLink, Outlet } from 'react-router-dom'
import { PRODUCT } from '../mock/product'
import { useDemo } from '../store/DemoContext'
import { AgentAssistant } from './AgentAssistant'

const NAV_ITEMS = [
  { to: '/knowledge', label: '素材/知识库' },
  { to: '/trends', label: '热点雷达' },
  { to: '/matrix', label: '矩阵工坊' },
  { to: '/accounts', label: '平台账号' },
  { to: '/calendar', label: '宣发日历' },
  { to: '/dashboard', label: '数据看板' },
] as const

export function AppShell() {
  const { dispatch } = useDemo()

  return (
    <div style={{ display: 'flex', height: '100%', minHeight: '100vh' }}>
      <aside
        style={{
          width: 'var(--sidebar-width)',
          flexShrink: 0,
          background: 'var(--color-surface)',
          borderRight: '1px solid var(--color-border)',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div
          style={{
            padding: '20px 16px 16px',
            borderBottom: '1px solid var(--color-border)',
          }}
        >
          <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--color-primary)' }}>
            矩阵宣发
          </div>
          <div style={{ marginTop: 4, fontSize: 12, color: 'var(--color-text-secondary)' }}>
            AI 社媒宣发工作台
          </div>
        </div>
        <nav style={{ flex: 1, padding: '12px 8px' }}>
          {NAV_ITEMS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              style={({ isActive }) => ({
                display: 'block',
                padding: '10px 12px',
                marginBottom: 4,
                borderRadius: 6,
                fontSize: 14,
                fontWeight: isActive ? 600 : 400,
                color: isActive ? 'var(--color-primary)' : 'var(--color-text)',
                background: isActive ? 'var(--color-primary-soft)' : 'transparent',
                textDecoration: 'none',
                transition: 'background 0.15s ease, color 0.15s ease',
              })}
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <header
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px 24px',
            background: 'var(--color-surface)',
            borderBottom: '1px solid var(--color-border)',
          }}
        >
          <span style={{ fontSize: 15, fontWeight: 500 }}>{PRODUCT.name}</span>
          <button
            type="button"
            onClick={() => dispatch({ type: 'RESET' })}
            style={{
              padding: '6px 14px',
              border: '1px solid var(--color-border)',
              borderRadius: 6,
              fontSize: 13,
              background: 'var(--color-surface)',
              color: 'var(--color-text-secondary)',
            }}
          >
            重置演示
          </button>
        </header>

        <main style={{ flex: 1, padding: 24, overflow: 'auto' }}>
          <div className="page-enter">
            <Outlet />
          </div>
        </main>
      </div>

      <AgentAssistant />
    </div>
  )
}
