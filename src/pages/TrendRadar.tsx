import { useCallback, type CSSProperties } from 'react'
import { LoadingButton } from '../components/LoadingButton'
import { StatusBadge, scoreVariant } from '../components/StatusBadge'
import { TRENDS } from '../mock/trends'
import { useDemo } from '../store/DemoContext'
import type { Platform } from '../types'

const PLATFORM_LABELS: Record<Platform, string> = {
  wechat: '公众号',
  douyin: '抖音',
  xiaohongshu: '小红书',
  weibo: '微博',
  zhihu: '知乎',
  industry: '行业媒体',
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

const sectionStyle: CSSProperties = {
  background: 'var(--color-surface)',
  border: '1px solid var(--color-border)',
  borderRadius: 8,
  overflow: 'hidden',
}

const sectionHeaderStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '14px 16px',
  borderBottom: '1px solid var(--color-border)',
}

export default function TrendRadar() {
  const { state, dispatch } = useDemo()
  const { selectedTrendIds, topics } = state
  const atMaxSelection = selectedTrendIds.length >= 3

  const handleToggle = useCallback(
    (id: string) => {
      dispatch({ type: 'TOGGLE_TREND', id })
    },
    [dispatch],
  )

  const handleGenerate = useCallback(() => {
    dispatch({ type: 'GENERATE_TOPICS' })
  }, [dispatch])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>热点雷达</h1>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--color-text-secondary)' }}>
            从行业热点中筛选与产品最匹配的方向，最多勾选 3 条生成选题
          </p>
        </div>
        <StatusBadge variant={selectedTrendIds.length > 0 ? 'success' : 'neutral'}>
          已选 {selectedTrendIds.length}/3
        </StatusBadge>
      </div>

      <section style={sectionStyle}>
        <div style={sectionHeaderStyle}>
          <span style={{ fontSize: 15, fontWeight: 600 }}>热点列表</span>
          <LoadingButton onClick={handleGenerate}>生成选题</LoadingButton>
        </div>

        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={{ ...thStyle, width: 44 }} aria-label="选择" />
              <th style={thStyle}>标题</th>
              <th style={{ ...thStyle, width: 100 }}>平台</th>
              <th style={{ ...thStyle, width: 80 }}>热度</th>
              <th style={{ ...thStyle, width: 100 }}>匹配分</th>
            </tr>
          </thead>
          <tbody>
            {TRENDS.map((trend) => {
              const checked = selectedTrendIds.includes(trend.id)
              const disabled = !checked && atMaxSelection

              return (
                <tr
                  key={trend.id}
                  style={disabled ? { opacity: 0.55 } : undefined}
                >
                  <td style={tdStyle}>
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={disabled}
                      onChange={() => handleToggle(trend.id)}
                      aria-label={`选择热点：${trend.title}`}
                      style={{ width: 16, height: 16, cursor: disabled ? 'not-allowed' : 'pointer' }}
                    />
                  </td>
                  <td style={tdStyle}>{trend.title}</td>
                  <td style={{ ...tdStyle, color: 'var(--color-text-secondary)' }}>
                    {trend.platform}
                  </td>
                  <td style={tdStyle}>{trend.heat}</td>
                  <td style={tdStyle}>
                    <StatusBadge variant={scoreVariant(trend.matchScore)}>
                      {trend.matchScore}
                    </StatusBadge>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </section>

      {topics.length > 0 && (
        <section style={sectionStyle}>
          <div style={{ ...sectionHeaderStyle, borderBottom: '1px solid var(--color-border)' }}>
            <span style={{ fontSize: 15, fontWeight: 600 }}>生成选题</span>
            <span style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
              共 {topics.length} 条
            </span>
          </div>
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={thStyle}>标题</th>
                <th style={thStyle}>切入角度</th>
                <th style={{ ...thStyle, width: 180 }}>目标平台</th>
                <th style={{ ...thStyle, width: 100 }}>匹配分</th>
              </tr>
            </thead>
            <tbody>
              {topics.map((topic) => (
                <tr key={topic.id}>
                  <td style={{ ...tdStyle, fontWeight: 500 }}>{topic.title}</td>
                  <td style={{ ...tdStyle, color: 'var(--color-text-secondary)' }}>
                    {topic.angle}
                  </td>
                  <td style={tdStyle}>
                    {topic.targetPlatforms.map((p) => PLATFORM_LABELS[p]).join('、')}
                  </td>
                  <td style={tdStyle}>
                    <StatusBadge variant={scoreVariant(topic.matchScore)}>
                      {topic.matchScore}
                    </StatusBadge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  )
}
