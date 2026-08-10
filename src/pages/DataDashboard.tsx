import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { LoadingButton } from '../components/LoadingButton'
import { StatusBadge, scoreVariant } from '../components/StatusBadge'
import { BASE_METRICS, buildWeeklyTrend } from '../mock/metrics'
import { useDemo } from '../store/DemoContext'

const STAT_LABELS: { key: 'impressions' | 'reads' | 'engagement' | 'followers' | 'leads'; label: string }[] = [
  { key: 'impressions', label: '曝光' },
  { key: 'reads', label: '阅读' },
  { key: 'engagement', label: '互动' },
  { key: 'followers', label: '涨粉' },
  { key: 'leads', label: '留资' },
]

const CHART_COLORS = {
  primary: '#e8784a',
  secondary: '#f0a08a',
  tertiary: '#e8b4bc',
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

const chartWrapStyle: CSSProperties = {
  width: '100%',
  height: 280,
  padding: '8px 12px 16px',
}

function formatNumber(n: number): string {
  return n.toLocaleString('zh-CN')
}

function formatCompact(n: number): string {
  if (n >= 10000) return `${(n / 10000).toFixed(1)}万`
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`
  return String(n)
}

const tooltipStyle = {
  borderRadius: 6,
  border: '1px solid var(--color-border)',
  fontSize: 12,
  boxShadow: 'none',
}

export default function DataDashboard() {
  const { state, dispatch } = useDemo()
  const metrics = state.metrics ?? BASE_METRICS
  const { review, posts } = state
  const [generating, setGenerating] = useState(false)
  const timerRef = useRef<number | null>(null)
  const generatingRef = useRef(false)

  const publishedCount = posts.filter((p) => p.status === 'published').length

  const weeklyData = useMemo(() => buildWeeklyTrend(metrics), [metrics])
  const platformBarData = useMemo(
    () =>
      metrics.byPlatform.map((row) => ({
        name: row.label,
        reads: row.reads,
        leads: row.leads,
      })),
    [metrics.byPlatform],
  )
  const roiBarData = useMemo(
    () =>
      [...metrics.byPlatform]
        .sort((a, b) => b.roiScore - a.roiScore)
        .map((row) => ({
          name: row.label,
          roi: row.roiScore,
        })),
    [metrics.byPlatform],
  )

  const cancelTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
    generatingRef.current = false
    setGenerating(false)
  }, [])

  useEffect(() => () => cancelTimer(), [cancelTimer])

  useEffect(() => {
    if (generatingRef.current && review) {
      cancelTimer()
    }
  }, [review, cancelTimer])

  const handleReview = () => {
    if (generatingRef.current) return
    generatingRef.current = true
    setGenerating(true)
    timerRef.current = window.setTimeout(() => {
      if (!generatingRef.current) return
      timerRef.current = null
      generatingRef.current = false
      setGenerating(false)
      dispatch({ type: 'GENERATE_REVIEW' })
    }, 600)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, color: 'var(--color-text)', letterSpacing: '-0.02em' }}>数据看板</h1>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--color-text-secondary)' }}>
            汇总假数据指标与图表，生成 AI 复盘结论与下周重心
          </p>
        </div>
        <StatusBadge variant={review ? 'success' : publishedCount > 0 ? 'warning' : 'neutral'}>
          {review ? '已复盘' : publishedCount > 0 ? `已发布 ${publishedCount} 条` : '待发布回流'}
        </StatusBadge>
      </div>

      <section style={sectionStyle}>
        <div style={sectionHeaderStyle}>
          <span style={{ fontSize: 15, fontWeight: 600 }}>核心指标</span>
          <span style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
            演示假数 · 发布后复盘可轻微上浮
          </span>
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
            gap: 0,
          }}
        >
          {STAT_LABELS.map(({ key, label }, index) => (
            <div
              key={key}
              style={{
                padding: '18px 16px',
                borderRight:
                  index < STAT_LABELS.length - 1 ? '1px solid var(--color-border)' : undefined,
              }}
            >
              <div style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 8 }}>
                {label}
              </div>
              <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: '-0.02em' }}>
                {formatNumber(metrics[key])}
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
            <LineChart data={weeklyData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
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
                activeDot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="reads"
                name="阅读"
                stroke={CHART_COLORS.primary}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="engagement"
                name="互动"
                stroke={CHART_COLORS.secondary}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      <div className="dashboard-charts-row">
        <section style={sectionStyle}>
          <div style={sectionHeaderStyle}>
            <span style={{ fontSize: 15, fontWeight: 600 }}>分平台阅读</span>
            <span style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>柱状对比</span>
          </div>
          <div style={chartWrapStyle}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={platformBarData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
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
                />
                <Bar
                  dataKey="reads"
                  name="阅读"
                  fill={CHART_COLORS.primary}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={36}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section style={sectionStyle}>
          <div style={sectionHeaderStyle}>
            <span style={{ fontSize: 15, fontWeight: 600 }}>平台 ROI</span>
            <span style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>横向对比</span>
          </div>
          <div style={chartWrapStyle}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={roiBarData}
                margin={{ top: 8, right: 24, left: 8, bottom: 0 }}
              >
                <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" horizontal={false} />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tick={{ fill: CHART_COLORS.text, fontSize: 12 }}
                  axisLine={{ stroke: CHART_COLORS.grid }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={64}
                  tick={{ fill: CHART_COLORS.text, fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value) => [`${Number(value ?? 0)} 分`, 'ROI']}
                />
                <Bar
                  dataKey="roi"
                  name="ROI"
                  fill={CHART_COLORS.secondary}
                  radius={[0, 4, 4, 0]}
                  maxBarSize={18}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <section style={sectionStyle}>
        <div style={sectionHeaderStyle}>
          <span style={{ fontSize: 15, fontWeight: 600 }}>分平台表现</span>
        </div>
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={thStyle}>平台</th>
              <th style={{ ...thStyle, width: 120 }}>阅读</th>
              <th style={{ ...thStyle, width: 100 }}>留资</th>
              <th style={{ ...thStyle, width: 110 }}>ROI 分</th>
            </tr>
          </thead>
          <tbody>
            {metrics.byPlatform.map((row) => (
              <tr key={row.platform}>
                <td style={{ ...tdStyle, fontWeight: 500 }}>{row.label}</td>
                <td style={tdStyle}>{formatNumber(row.reads)}</td>
                <td style={tdStyle}>{formatNumber(row.leads)}</td>
                <td style={tdStyle}>
                  <StatusBadge variant={scoreVariant(row.roiScore)}>{row.roiScore}</StatusBadge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section style={sectionStyle}>
        <div style={sectionHeaderStyle}>
          <span style={{ fontSize: 15, fontWeight: 600 }}>AI 复盘</span>
          <LoadingButton loading={generating} onClick={handleReview}>
            生成 AI 复盘
          </LoadingButton>
        </div>
        {!review ? (
          <div
            style={{
              padding: '28px 16px',
              textAlign: 'center',
              fontSize: 13,
              color: 'var(--color-text-secondary)',
            }}
          >
            点击「生成 AI 复盘」输出结论文案与下周投放重心
            {publishedCount === 0 ? '（建议先在日历模拟发布）' : ''}
          </div>
        ) : (
          <div
            className="page-enter"
            style={{ padding: '16px 16px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}
          >
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>结论</div>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14, lineHeight: 1.7 }}>
                {review.conclusions.map((line) => (
                  <li key={line} style={{ marginBottom: 4 }}>
                    {line}
                  </li>
                ))}
              </ul>
            </div>
            <div
              style={{
                padding: '12px 14px',
                background: 'var(--color-primary-soft)',
                borderRadius: 6,
                fontSize: 14,
                lineHeight: 1.6,
              }}
            >
              <span style={{ fontWeight: 600, marginRight: 8 }}>下周重心</span>
              {review.nextWeekFocus}
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
