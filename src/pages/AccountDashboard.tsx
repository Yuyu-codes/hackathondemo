import { useMemo, type CSSProperties } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { StatusBadge } from '../components/StatusBadge'
import { getAccountDashboardData } from '../mock/accountMetrics'
import { useDemo } from '../store/DemoContext'

const CHART_COLORS = {
  primary: '#e8784a',
  secondary: '#f0a08a',
  tertiary: '#e8b4bc',
  pie: ['#e8784a', '#f0a08a', '#e8b4bc'],
  grid: '#f5d0c8',
  text: '#78716c',
}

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
  padding: '14px 16px',
  borderBottom: '1px solid var(--color-border)',
}

const chartWrapStyle: CSSProperties = {
  width: '100%',
  height: 280,
  padding: '8px 12px 16px',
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
}

const backBtnStyle: CSSProperties = {
  padding: '6px 12px',
  fontSize: 13,
  border: '1px solid var(--color-border)',
  borderRadius: 6,
  background: 'var(--color-surface)',
  color: 'var(--color-text)',
  textDecoration: 'none',
  display: 'inline-flex',
  alignItems: 'center',
}

const tooltipStyle = {
  borderRadius: 6,
  border: '1px solid var(--color-border)',
  fontSize: 12,
  boxShadow: 'none',
}

function formatNumber(n: number): string {
  return n.toLocaleString('zh-CN')
}

function formatCompact(n: number): string {
  if (n >= 10000) return `${(n / 10000).toFixed(1)}万`
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`
  return String(n)
}

function formatFollowers(n: number): string {
  if (n >= 10000) return `${(n / 10000).toFixed(n % 10000 === 0 ? 0 : 1)}万`
  return n.toLocaleString('zh-CN')
}

const STATS: { key: 'impressions' | 'reads' | 'engagement' | 'followersGain' | 'leads'; label: string }[] =
  [
    { key: 'impressions', label: '曝光' },
    { key: 'reads', label: '阅读' },
    { key: 'engagement', label: '互动' },
    { key: 'followersGain', label: '涨粉' },
    { key: 'leads', label: '留资' },
  ]

export default function AccountDashboard() {
  const { accountId } = useParams<{ accountId: string }>()
  const { state } = useDemo()

  const account = state.accounts.find((a) => a.id === accountId)

  const data = useMemo(() => {
    if (!account) return null
    return getAccountDashboardData(account.id, account.platform, state.posts)
  }, [account, state.posts])

  if (!accountId || !account || !data) {
    return <Navigate to="/accounts" replace />
  }

  const postBarData = data.posts.slice(0, 6).map((p) => ({
    name: p.title.length > 10 ? `${p.title.slice(0, 10)}…` : p.title,
    fullTitle: p.title,
    reads: p.reads,
  }))

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }} className="page-enter">
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
        <div>
          <div style={{ marginBottom: 10 }}>
            <Link to="/accounts" style={backBtnStyle}>
              ← 返回账号列表
            </Link>
          </div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, color: 'var(--color-text)', letterSpacing: '-0.02em' }}>
            @{account.accountName}
            <span
              style={{
                marginLeft: 10,
                fontSize: 14,
                fontWeight: 500,
                color: 'var(--color-text-secondary)',
              }}
            >
              {account.platformLabel}
            </span>
          </h1>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--color-text-secondary)' }}>
            账号推送内容数据分析
            {account.note ? ` · ${account.note}` : ''}
            {' · '}
            粉丝 {formatFollowers(account.followers)}
          </p>
        </div>
        <StatusBadge variant={account.status === 'active' ? 'success' : 'neutral'}>
          {account.status === 'active' ? '启用' : '停用'}
        </StatusBadge>
      </div>

      <section style={sectionStyle}>
        <div style={sectionHeaderStyle}>
          <span style={{ fontSize: 15, fontWeight: 600 }}>核心指标</span>
          <span style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>本账号维度假数</span>
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
            gap: 0,
          }}
        >
          {STATS.map(({ key, label }, index) => (
            <div
              key={key}
              style={{
                padding: '18px 16px',
                borderRight: index < STATS.length - 1 ? '1px solid var(--color-border)' : undefined,
              }}
            >
              <div style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 8 }}>
                {label}
              </div>
              <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: '-0.02em' }}>
                {formatNumber(data[key])}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section style={sectionStyle}>
        <div style={sectionHeaderStyle}>
          <span style={{ fontSize: 15, fontWeight: 600 }}>近 7 日趋势</span>
          <span style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>曝光 / 阅读 / 互动</span>
        </div>
        <div style={chartWrapStyle}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data.weekly} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="day"
                tick={{ fill: CHART_COLORS.text, fontSize: 12 }}
                axisLine={{ stroke: CHART_COLORS.grid }}
                tickLine={false}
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
                formatter={(value) => formatNumber(Number(value ?? 0))}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line
                type="monotone"
                dataKey="impressions"
                name="曝光"
                stroke={CHART_COLORS.tertiary}
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="reads"
                name="阅读"
                stroke={CHART_COLORS.primary}
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="engagement"
                name="互动"
                stroke={CHART_COLORS.secondary}
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      <div className="dashboard-charts-row">
        <section style={sectionStyle}>
          <div style={sectionHeaderStyle}>
            <span style={{ fontSize: 15, fontWeight: 600 }}>推送内容阅读</span>
            <span style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>柱状对比</span>
          </div>
          <div style={chartWrapStyle}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={postBarData} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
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
                  width={44}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value) => formatNumber(Number(value ?? 0))}
                  labelFormatter={(_, payload) => {
                    const item = payload?.[0]?.payload as { fullTitle?: string } | undefined
                    return item?.fullTitle ?? ''
                  }}
                />
                <Bar
                  dataKey="reads"
                  name="阅读"
                  fill={CHART_COLORS.primary}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section style={sectionStyle}>
          <div style={sectionHeaderStyle}>
            <span style={{ fontSize: 15, fontWeight: 600 }}>互动构成</span>
            <span style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>点赞 / 评论 / 分享</span>
          </div>
          <div style={chartWrapStyle}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.interactionMix}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={92}
                  paddingAngle={2}
                >
                  {data.interactionMix.map((entry, index) => (
                    <Cell key={entry.name} fill={CHART_COLORS.pie[index % CHART_COLORS.pie.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value) => formatNumber(Number(value ?? 0))}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <section style={sectionStyle}>
        <div style={sectionHeaderStyle}>
          <span style={{ fontSize: 15, fontWeight: 600 }}>推送明细</span>
          <span style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
            共 {data.posts.length} 条
          </span>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={thStyle}>标题</th>
                <th style={{ ...thStyle, width: 110 }}>发布日期</th>
                <th style={{ ...thStyle, width: 90 }}>阅读</th>
                <th style={{ ...thStyle, width: 80 }}>点赞</th>
                <th style={{ ...thStyle, width: 80 }}>评论</th>
                <th style={{ ...thStyle, width: 80 }}>分享</th>
                <th style={{ ...thStyle, width: 100 }}>来源</th>
              </tr>
            </thead>
            <tbody>
              {data.posts.map((post) => (
                <tr key={post.id}>
                  <td style={{ ...tdStyle, fontWeight: 500 }}>{post.title}</td>
                  <td style={tdStyle}>{post.publishedAt}</td>
                  <td style={tdStyle}>{formatNumber(post.reads)}</td>
                  <td style={tdStyle}>{formatNumber(post.likes)}</td>
                  <td style={tdStyle}>{formatNumber(post.comments)}</td>
                  <td style={tdStyle}>{formatNumber(post.shares)}</td>
                  <td style={tdStyle}>
                    <StatusBadge variant={post.fromDemo ? 'success' : 'neutral'}>
                      {post.fromDemo ? '本次演示' : '历史样本'}
                    </StatusBadge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
