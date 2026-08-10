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
  { to: '/sentiment', label: '舆情监控' },
] as const

export function AppShell() {
  const { dispatch } = useDemo()

  return (
    <div style={{ display: 'flex', height: '100%', minHeight: '100vh' }}>
      <aside
        style={{
          width: 'var(--sidebar-width)',
          flexShrink: 0,
          background: 'var(--gradient-sidebar)',
          borderRight: '1px solid var(--color-border)',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '4px 0 24px #be123c08',
        }}
      >
        <div style={{ padding: '20px 16px 12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              aria-hidden
              style={{
                width: 36,
                height: 36,
                borderRadius: 12,
                flexShrink: 0,
                background: 'var(--gradient-brand)',
                boxShadow: '0 6px 14px #fb718544',
              }}
            />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--color-text)', lineHeight: 1.2 }}>
                矩阵宣发
              </div>
              <div style={{ marginTop: 2, fontSize: 12, color: 'var(--color-primary)', fontWeight: 500 }}>
                AI 社媒宣发工作台
              </div>
            </div>
          </div>
          <div
            aria-hidden
            style={{
              marginTop: 16,
              height: 6,
              borderRadius: 999,
              background: 'var(--gradient-accent)',
            }}
          />
        </div>
        <nav style={{ flex: 1, padding: '8px 12px 16px' }}>
          {NAV_ITEMS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              style={({ isActive }) => ({
                display: 'block',
                padding: '10px 12px',
                marginBottom: 6,
                borderRadius: 14,
                fontSize: 14,
                fontWeight: isActive ? 700 : 500,
                color: isActive ? '#ffffff' : 'var(--color-text-muted)',
                background: isActive ? 'var(--gradient-nav-active)' : '#fff7f5',
                boxShadow: isActive ? 'var(--shadow-nav)' : 'none',
                textDecoration: 'none',
                transition: 'box-shadow 0.18s ease, color 0.15s ease, background 0.15s ease',
              })}
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          background: 'transparent',
        }}
      >
        <header
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            margin: '16px 20px 0',
            padding: '0 24px',
            height: 64,
            background: 'var(--color-surface)',
            borderRadius: 20,
            boxShadow: 'var(--shadow-card)',
            border: '1px solid rgba(255,255,255,0.8)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
            <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--color-text)' }}>
              {PRODUCT.name}
            </span>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '4px 12px',
                borderRadius: 'var(--radius-pill)',
                background: 'var(--color-success-soft)',
                color: 'var(--color-success)',
                fontSize: 12,
                fontWeight: 600,
                flexShrink: 0,
              }}
            >
              Demo 就绪
            </span>
          </div>
          <button
            type="button"
            onClick={() => dispatch({ type: 'RESET' })}
            style={{
              padding: '7px 14px',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              fontSize: 13,
              fontWeight: 500,
              background: 'var(--color-primary-soft)',
              color: 'var(--color-text-muted)',
            }}
          >
            重置演示
          </button>
        </header>

        <main style={{ flex: 1, padding: 'var(--main-padding)', overflow: 'auto' }}>
          <div className="page-enter">
            <Outlet />
          </div>
        </main>
      </div>

      <AgentAssistant />
    </div>
  )
}
