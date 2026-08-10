import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { LoadingButton } from '../components/LoadingButton'
import { StatusBadge } from '../components/StatusBadge'
import {
  buildAccountSentimentCompare,
  buildSentimentReport,
  SENTIMENT_LABEL_TEXT,
  type SentimentComment,
  type SentimentLabel,
  type SentimentReport,
} from '../mock/sentiment'
import { useDemo } from '../store/DemoContext'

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
  padding: '12px 16px',
  borderBottom: '1px solid var(--color-border)',
}

const selectStyle: CSSProperties = {
  padding: '7px 10px',
  border: '1px solid var(--color-border)',
  borderRadius: 6,
  fontSize: 13,
  fontFamily: 'inherit',
  background: 'var(--color-surface)',
  minWidth: 220,
}

const tableStyle: CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
  fontSize: 13,
}

const thStyle: CSSProperties = {
  textAlign: 'left',
  padding: '8px 12px',
  fontWeight: 600,
  color: 'var(--color-text-secondary)',
  borderBottom: '1px solid var(--color-border)',
  background: 'var(--color-bg)',
}

const tdStyle: CSSProperties = {
  padding: '8px 12px',
  borderBottom: '1px solid var(--color-border)',
  verticalAlign: 'top',
}

const COLORS = {
  positive: '#059669',
  neutral: '#a8a29e',
  negative: '#e11d48',
  primary: '#e8784a',
  grid: '#f5d0c8',
  text: '#78716c',
}

const tooltipStyle = {
  borderRadius: 6,
  border: '1px solid var(--color-border)',
  fontSize: 12,
  boxShadow: 'none',
}

function sentimentVariant(s: SentimentLabel): 'success' | 'neutral' | 'danger' {
  if (s === 'positive') return 'success'
  if (s === 'negative') return 'danger'
  return 'neutral'
}

export default function SentimentMonitor() {
  const { state } = useDemo()
  const { accounts } = state

  const [accountId, setAccountId] = useState(accounts[0]?.id ?? '')
  const [analyzing, setAnalyzing] = useState(false)
  const [report, setReport] = useState<SentimentReport | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const timerRef = useRef<number | null>(null)

  const selectedAccount = accounts.find((a) => a.id === accountId) ?? accounts[0]

  useEffect(() => {
    if (!accounts.length) {
      setAccountId('')
      return
    }
    if (!accounts.some((a) => a.id === accountId)) {
      setAccountId(accounts[0].id)
    }
  }, [accounts, accountId])

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    },
    [],
  )

  const compareData = useMemo(
    () =>
      buildAccountSentimentCompare(
        accounts.map((a) => ({
          id: a.id,
          accountName: a.accountName,
          platformLabel: a.platformLabel,
          platform: a.platform,
        })),
      ).map((row) => {
        const acc = accounts.find((a) => a.id === row.accountId)
        return {
          ...row,
          name: acc
            ? acc.accountName.length > 6
              ? `${acc.accountName.slice(0, 6)}…`
              : acc.accountName
            : row.accountId,
          fullName: acc?.accountName ?? row.accountId,
          negativePct: Math.round(row.negativeRate * 100),
        }
      }),
    [accounts],
  )

  const pieData = useMemo(() => {
    if (!report) return []
    return [
      { name: '正面', key: 'positive', value: report.overview.positive, color: COLORS.positive },
      { name: '中性', key: 'neutral', value: report.overview.neutral, color: COLORS.neutral },
      { name: '负面', key: 'negative', value: report.overview.negative, color: COLORS.negative },
    ]
  }, [report])

  const runAnalyze = useCallback(() => {
    if (!selectedAccount || analyzing) return
    setAnalyzing(true)
    setExpandedId(null)
    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null
      setReport(buildSentimentReport(selectedAccount.id, selectedAccount.platformLabel))
      setAnalyzing(false)
    }, 900)
  }, [selectedAccount, analyzing])

  const onToggleSummary = (comment: SentimentComment) => {
    setExpandedId((id) => (id === comment.id ? null : comment.id))
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, color: 'var(--color-text)', letterSpacing: '-0.02em' }}>舆情监控</h1>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--color-text-secondary)' }}>
            AI 收集并分析各账号评论情绪、热词与风险点（演示数据）
          </p>
        </div>
        <StatusBadge variant={report ? 'success' : 'neutral'}>
          {report ? `已分析 ${report.overview.total} 条` : '待分析'}
        </StatusBadge>
      </div>

      <section style={sectionStyle}>
        <div style={{ ...sectionHeaderStyle, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 14, fontWeight: 600 }}>分析账号</span>
            <select
              style={selectStyle}
              value={selectedAccount?.id ?? ''}
              onChange={(e) => {
                setAccountId(e.target.value)
                setReport(null)
                setExpandedId(null)
              }}
              disabled={!accounts.length}
            >
              {accounts.length === 0 ? (
                <option value="">暂无账号</option>
              ) : (
                accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.platformLabel} · {a.accountName}
                  </option>
                ))
              )}
            </select>
          </div>
          <LoadingButton loading={analyzing} onClick={runAnalyze} disabled={!selectedAccount}>
            AI 拉取评论分析
          </LoadingButton>
        </div>
        {report && (
          <div
            style={{
              padding: '10px 16px',
              fontSize: 12,
              color: 'var(--color-text-secondary)',
              borderBottom: '1px solid var(--color-border)',
            }}
          >
            最近分析时间：{report.fetchedAt} · @{selectedAccount?.accountName}
          </div>
        )}
      </section>

      {accounts.length > 0 && (
        <section style={sectionStyle}>
          <div style={sectionHeaderStyle}>
            <span style={{ fontSize: 14, fontWeight: 600 }}>账号负面率对比</span>
            <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
              全账号抽样对比
            </span>
          </div>
          <div style={{ width: '100%', height: 200, padding: '4px 12px 12px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={compareData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid stroke={COLORS.grid} strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: COLORS.text, fontSize: 11 }}
                  axisLine={{ stroke: COLORS.grid }}
                  tickLine={false}
                  interval={0}
                />
                <YAxis
                  tick={{ fill: COLORS.text, fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  unit="%"
                  width={40}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value) => [`${value}%`, '负面率']}
                  labelFormatter={(_, payload) => {
                    const row = payload?.[0]?.payload as { fullName?: string } | undefined
                    return row?.fullName ?? ''
                  }}
                />
                <Bar dataKey="negativePct" name="负面率" fill={COLORS.negative} radius={[4, 4, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {!report && !analyzing && (
        <section style={sectionStyle}>
          <div
            style={{
              padding: '36px 16px',
              textAlign: 'center',
              fontSize: 13,
              color: 'var(--color-text-secondary)',
            }}
          >
            选择账号后点击「AI 拉取评论分析」，生成情绪分布、热词与评论解读
          </div>
        </section>
      )}

      {report && (
        <>
          <div className="dashboard-charts-row">
            <section style={sectionStyle}>
              <div style={sectionHeaderStyle}>
                <span style={{ fontSize: 14, fontWeight: 600 }}>情绪概览</span>
                <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
                  正 {report.overview.positive} · 中 {report.overview.neutral} · 负{' '}
                  {report.overview.negative}
                </span>
              </div>
              <div style={{ height: 220, padding: '4px 8px 12px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={82}
                      paddingAngle={2}
                    >
                      {pieData.map((entry) => (
                        <Cell key={entry.key} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section style={sectionStyle}>
              <div style={sectionHeaderStyle}>
                <span style={{ fontSize: 14, fontWeight: 600 }}>评论热词</span>
              </div>
              <div
                style={{
                  padding: 14,
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 8,
                  alignContent: 'flex-start',
                  minHeight: 220,
                }}
              >
                {report.keywords.map((k) => (
                  <span
                    key={k.word}
                    style={{
                      padding: '4px 10px',
                      borderRadius: 999,
                      fontSize: 12 + Math.round(k.weight / 40),
                      fontWeight: 600,
                      background:
                        k.sentiment === 'positive'
                          ? 'rgba(56, 158, 13, 0.12)'
                          : k.sentiment === 'negative'
                            ? 'rgba(212, 56, 13, 0.12)'
                            : 'var(--color-bg)',
                      color:
                        k.sentiment === 'positive'
                          ? COLORS.positive
                          : k.sentiment === 'negative'
                            ? COLORS.negative
                            : COLORS.text,
                      border: '1px solid var(--color-border)',
                    }}
                    title={`权重 ${k.weight}`}
                  >
                    {k.word}
                  </span>
                ))}
              </div>
            </section>
          </div>

          <section style={sectionStyle}>
            <div style={sectionHeaderStyle}>
              <span style={{ fontSize: 14, fontWeight: 600 }}>AI 舆情洞察</span>
            </div>
            <div
              style={{
                padding: '12px 16px 16px',
                fontSize: 14,
                lineHeight: 1.7,
                background: 'var(--color-primary-soft)',
              }}
            >
              {report.aiInsight}
            </div>
          </section>

          <section style={sectionStyle}>
            <div style={sectionHeaderStyle}>
              <span style={{ fontSize: 14, fontWeight: 600 }}>评论明细</span>
              <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
                点击「AI 摘要」查看单条解读
              </span>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={tableStyle}>
                <thead>
                  <tr>
                    <th style={thStyle}>评论</th>
                    <th style={{ ...thStyle, width: 88 }}>情绪</th>
                    <th style={{ ...thStyle, width: 100 }}>作者</th>
                    <th style={{ ...thStyle, width: 140 }}>时间</th>
                    <th style={{ ...thStyle, width: 100 }}>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {report.comments.map((c) => (
                    <Fragment key={c.id}>
                      <tr>
                        <td style={tdStyle}>{c.content}</td>
                        <td style={tdStyle}>
                          <StatusBadge variant={sentimentVariant(c.sentiment)}>
                            {SENTIMENT_LABEL_TEXT[c.sentiment]}
                          </StatusBadge>
                        </td>
                        <td style={{ ...tdStyle, color: 'var(--color-text-secondary)' }}>
                          {c.author}
                        </td>
                        <td style={{ ...tdStyle, color: 'var(--color-text-secondary)', fontSize: 12 }}>
                          {c.publishedAt}
                        </td>
                        <td style={tdStyle}>
                          <button
                            type="button"
                            onClick={() => onToggleSummary(c)}
                            style={{
                              padding: '3px 8px',
                              fontSize: 12,
                              border: '1px solid var(--color-border)',
                              borderRadius: 4,
                              background: 'var(--color-surface)',
                              color: 'var(--color-primary)',
                              fontWeight: 600,
                            }}
                          >
                            AI 摘要
                          </button>
                        </td>
                      </tr>
                      {expandedId === c.id && (
                        <tr>
                          <td
                            colSpan={5}
                            style={{
                              ...tdStyle,
                              background: 'var(--color-bg)',
                              color: 'var(--color-text-secondary)',
                              fontSize: 13,
                              lineHeight: 1.6,
                            }}
                          >
                            <strong style={{ color: 'var(--color-text)' }}>AI 解读：</strong>
                            {c.aiSummary}
                            <span style={{ marginLeft: 12 }}>置信 {Math.round(c.score * 100)}%</span>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  )
}
