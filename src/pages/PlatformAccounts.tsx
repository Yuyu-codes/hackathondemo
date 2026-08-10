import { useMemo, useState, type CSSProperties, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { StatusBadge } from '../components/StatusBadge'
import { useDemo } from '../store/DemoContext'
import type { AccountStatus, Platform, PlatformAccount } from '../types'

const PLATFORM_OPTIONS: { platform: Platform; label: string }[] = [
  { platform: 'wechat', label: '公众号' },
  { platform: 'douyin', label: '抖音' },
  { platform: 'xiaohongshu', label: '小红书' },
  { platform: 'weibo', label: '微博' },
  { platform: 'zhihu', label: '知乎' },
  { platform: 'industry', label: '行业媒体' },
]

const emptyForm = (): Omit<PlatformAccount, 'id'> => ({
  platform: 'wechat',
  platformLabel: '公众号',
  accountName: '',
  password: '',
  followers: 0,
  note: '',
  status: 'active',
})

const sectionStyle: CSSProperties = {
  background: 'var(--color-surface)',
  border: '1px solid var(--color-border)',
  borderRadius: 16,
  overflow: 'hidden',
  boxShadow: 'var(--shadow-card)',
}

const sectionHeaderStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 12,
  padding: '14px 16px',
  borderBottom: '1px solid var(--color-border)',
}

const tableStyle: CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
  fontSize: 14,
}

const thStyle: CSSProperties = {
  textAlign: 'left',
  padding: '10px 12px',
  fontWeight: 600,
  color: 'var(--color-text-secondary)',
  borderBottom: '1px solid var(--color-border)',
  background: 'var(--color-bg)',
}

const tdStyle: CSSProperties = {
  padding: '10px 12px',
  borderBottom: '1px solid var(--color-border)',
  color: 'var(--color-text)',
  verticalAlign: 'middle',
}

const inputStyle: CSSProperties = {
  width: '100%',
  padding: '8px 10px',
  border: '1px solid var(--color-border)',
  borderRadius: 6,
  fontSize: 13,
  fontFamily: 'inherit',
  background: 'var(--color-surface)',
  color: 'var(--color-text)',
}

const smallBtnStyle: CSSProperties = {
  padding: '4px 10px',
  fontSize: 12,
  fontWeight: 500,
  border: '1px solid var(--color-border)',
  borderRadius: 4,
  background: 'var(--color-surface)',
  color: 'var(--color-text)',
}

const primaryBtnStyle: CSSProperties = {
  ...smallBtnStyle,
  border: 'none',
  borderRadius: 12,
  fontWeight: 700,
  background: 'var(--color-primary)',
  color: '#fff',
  padding: '8px 14px',
  fontSize: 13,
  boxShadow: '0 6px 14px #e8784a40',
}

function formatFollowers(n: number): string {
  if (n >= 10000) return `${(n / 10000).toFixed(n % 10000 === 0 ? 0 : 1)}万`
  return n.toLocaleString('zh-CN')
}

function formatCompact(n: number): string {
  if (n >= 10000) return `${(n / 10000).toFixed(1)}万`
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`
  return String(n)
}

const CHART_COLORS = {
  active: '#e8784a',
  disabled: '#d6d3d1',
  grid: '#f5d0c8',
  text: '#78716c',
}

const tooltipStyle = {
  borderRadius: 6,
  border: '1px solid var(--color-border)',
  fontSize: 12,
  boxShadow: 'none',
}

export default function PlatformAccounts() {
  const { state, dispatch } = useDemo()
  const { accounts } = state

  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({})

  const activeCount = useMemo(
    () => accounts.filter((a) => a.status === 'active').length,
    [accounts],
  )

  const followerChartData = useMemo(
    () =>
      [...accounts]
        .sort((a, b) => b.followers - a.followers)
        .map((a) => ({
          id: a.id,
          name:
            a.accountName.length > 8 ? `${a.accountName.slice(0, 8)}…` : a.accountName,
          fullName: a.accountName,
          platform: a.platformLabel,
          followers: a.followers,
          active: a.status === 'active',
        })),
    [accounts],
  )

  const openCreate = () => {
    setEditingId(null)
    setForm(emptyForm())
    setFormOpen(true)
  }

  const openEdit = (account: PlatformAccount) => {
    setEditingId(account.id)
    setForm({
      platform: account.platform,
      platformLabel: account.platformLabel,
      accountName: account.accountName,
      password: account.password,
      followers: account.followers,
      note: account.note ?? '',
      status: account.status,
    })
    setFormOpen(true)
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditingId(null)
    setForm(emptyForm())
  }

  const onPlatformChange = (platform: Platform) => {
    const opt = PLATFORM_OPTIONS.find((p) => p.platform === platform)!
    setForm((f) => ({ ...f, platform, platformLabel: opt.label }))
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!form.accountName.trim() || !form.password.trim()) return
    const payload: PlatformAccount = {
      id: editingId ?? `acc-${Date.now()}`,
      platform: form.platform,
      platformLabel: form.platformLabel,
      accountName: form.accountName.trim(),
      password: form.password,
      followers: Number.isFinite(form.followers) ? Math.max(0, Math.floor(form.followers)) : 0,
      note: form.note?.trim() || undefined,
      status: form.status,
    }
    dispatch({
      type: editingId ? 'UPDATE_ACCOUNT' : 'ADD_ACCOUNT',
      account: payload,
    })
    closeForm()
  }

  const onDelete = (id: string, name: string) => {
    if (!window.confirm(`确认删除账号「${name}」？`)) return
    dispatch({ type: 'DELETE_ACCOUNT', id })
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, color: 'var(--color-text)', letterSpacing: '-0.02em' }}>平台账号管理</h1>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--color-text-secondary)' }}>
            维护各平台投放账号；宣发日历模拟发布时需选择启用中的账号
          </p>
        </div>
        <StatusBadge variant={activeCount > 0 ? 'success' : 'warning'}>
          启用 {activeCount} / 共 {accounts.length}
        </StatusBadge>
      </div>

      {accounts.length > 0 && (
        <section style={sectionStyle}>
          <div style={sectionHeaderStyle}>
            <span style={{ fontSize: 15, fontWeight: 600 }}>粉丝对比</span>
            <span style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
              按粉丝数从高到低 · 灰色为停用账号
            </span>
          </div>
          <div style={{ width: '100%', height: 240, padding: '8px 12px 16px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={followerChartData}
                margin={{ top: 8, right: 12, left: 0, bottom: 4 }}
              >
                <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: CHART_COLORS.text, fontSize: 11 }}
                  axisLine={{ stroke: CHART_COLORS.grid }}
                  tickLine={false}
                  interval={0}
                />
                <YAxis
                  tick={{ fill: CHART_COLORS.text, fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={formatCompact}
                  width={48}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value) => [formatFollowers(Number(value ?? 0)), '粉丝数']}
                  labelFormatter={(_, payload) => {
                    const row = payload?.[0]?.payload as
                      | { fullName?: string; platform?: string }
                      | undefined
                    if (!row) return ''
                    return `${row.fullName ?? ''}（${row.platform ?? ''}）`
                  }}
                />
                <Bar dataKey="followers" name="粉丝数" radius={[4, 4, 0, 0]} maxBarSize={40}>
                  {followerChartData.map((row) => (
                    <Cell
                      key={row.id}
                      fill={row.active ? CHART_COLORS.active : CHART_COLORS.disabled}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      <section style={sectionStyle}>
        <div style={sectionHeaderStyle}>
          <span style={{ fontSize: 15, fontWeight: 600 }}>账号列表</span>
          <button type="button" style={primaryBtnStyle} onClick={openCreate}>
            新增账号
          </button>
        </div>

        {accounts.length === 0 ? (
          <div
            style={{
              padding: '28px 16px',
              textAlign: 'center',
              fontSize: 13,
              color: 'var(--color-text-secondary)',
            }}
          >
            暂无账号，请新增
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>平台</th>
                  <th style={thStyle}>账号名</th>
                  <th style={thStyle}>密码</th>
                  <th style={thStyle}>粉丝数</th>
                  <th style={thStyle}>备注</th>
                  <th style={thStyle}>状态</th>
                  <th style={thStyle}>操作</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((account) => {
                  const revealed = !!revealedIds[account.id]
                  return (
                    <tr key={account.id}>
                      <td style={tdStyle}>{account.platformLabel}</td>
                      <td style={tdStyle}>{account.accountName}</td>
                      <td style={tdStyle}>
                        <span style={{ fontFamily: 'ui-monospace, monospace', marginRight: 8 }}>
                          {revealed ? account.password : '••••••••'}
                        </span>
                        <button
                          type="button"
                          style={smallBtnStyle}
                          onClick={() =>
                            setRevealedIds((m) => ({ ...m, [account.id]: !revealed }))
                          }
                        >
                          {revealed ? '隐藏' : '显示'}
                        </button>
                      </td>
                      <td style={tdStyle}>{formatFollowers(account.followers)}</td>
                      <td style={tdStyle}>{account.note || '—'}</td>
                      <td style={tdStyle}>
                        <StatusBadge
                          variant={account.status === 'active' ? 'success' : 'neutral'}
                        >
                          {account.status === 'active' ? '启用' : '停用'}
                        </StatusBadge>
                      </td>
                      <td style={tdStyle}>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          <Link
                            to={`/accounts/${account.id}/dashboard`}
                            style={{ ...smallBtnStyle, textDecoration: 'none', display: 'inline-block' }}
                          >
                            数据
                          </Link>
                          <button
                            type="button"
                            style={smallBtnStyle}
                            onClick={() => openEdit(account)}
                          >
                            编辑
                          </button>
                          <button
                            type="button"
                            style={smallBtnStyle}
                            onClick={() => onDelete(account.id, account.accountName)}
                          >
                            删除
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {formOpen && (
        <section style={sectionStyle}>
          <div style={sectionHeaderStyle}>
            <span style={{ fontSize: 15, fontWeight: 600 }}>
              {editingId ? '编辑账号' : '新增账号'}
            </span>
            <button type="button" style={smallBtnStyle} onClick={closeForm}>
              取消
            </button>
          </div>
          <form
            onSubmit={onSubmit}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
              gap: 14,
              padding: 16,
            }}
          >
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>平台</span>
              <select
                style={inputStyle}
                value={form.platform}
                onChange={(e) => onPlatformChange(e.target.value as Platform)}
              >
                {PLATFORM_OPTIONS.map((o) => (
                  <option key={o.platform} value={o.platform}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>账号名</span>
              <input
                style={inputStyle}
                value={form.accountName}
                onChange={(e) => setForm((f) => ({ ...f, accountName: e.target.value }))}
                required
              />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>密码</span>
              <input
                style={inputStyle}
                type="text"
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                required
              />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>粉丝数</span>
              <input
                style={inputStyle}
                type="number"
                min={0}
                value={form.followers}
                onChange={(e) =>
                  setForm((f) => ({ ...f, followers: Number(e.target.value) || 0 }))
                }
              />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>备注</span>
              <input
                style={inputStyle}
                value={form.note ?? ''}
                onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
                placeholder="主号 / 矩阵号"
              />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>状态</span>
              <select
                style={inputStyle}
                value={form.status}
                onChange={(e) =>
                  setForm((f) => ({ ...f, status: e.target.value as AccountStatus }))
                }
              >
                <option value="active">启用</option>
                <option value="disabled">停用</option>
              </select>
            </label>
            <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8 }}>
              <button type="submit" style={primaryBtnStyle}>
                保存
              </button>
              <button type="button" style={smallBtnStyle} onClick={closeForm}>
                取消
              </button>
            </div>
          </form>
        </section>
      )}
    </div>
  )
}
