import { useCallback, useMemo, useState, type CSSProperties } from 'react'
import { LoadingButton } from '../components/LoadingButton'
import { StatusBadge, scoreVariant } from '../components/StatusBadge'
import {
  getTrendsForBoard,
  PLATFORM_BOARD_TABS,
  TREND_BOARD_TABS,
} from '../mock/trends'
import { useDemo } from '../store/DemoContext'
import type { Platform, TrendBoard } from '../types'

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

const tabStyle = (active: boolean): CSSProperties => ({
  padding: '8px 14px',
  fontSize: 13,
  fontWeight: active ? 600 : 500,
  border: 'none',
  borderBottom: active ? '2px solid var(--color-primary)' : '2px solid transparent',
  background: 'transparent',
  color: active ? 'var(--color-primary)' : 'var(--color-text-secondary)',
  marginBottom: -1,
})

const chipStyle = (active: boolean): CSSProperties => ({
  padding: '5px 12px',
  fontSize: 12,
  fontWeight: active ? 600 : 500,
  borderRadius: 999,
  border: active ? '1px solid var(--color-primary)' : '1px solid var(--color-border)',
  background: active ? 'var(--color-primary-soft)' : 'var(--color-surface)',
  color: active ? 'var(--color-primary)' : 'var(--color-text-secondary)',
})

export default function TrendRadar() {
  const { state, dispatch } = useDemo()
  const { selectedTrendIds, topics } = state
  const atMaxSelection = selectedTrendIds.length >= 3

  const [board, setBoard] = useState<TrendBoard>('overall')
  const [platformKey, setPlatformKey] = useState<Platform>('douyin')

  const visibleTrends = useMemo(
    () => getTrendsForBoard(board, board === 'platform' ? platformKey : undefined),
    [board, platformKey],
  )

  const handleToggle = useCallback(
    (id: string) => {
      dispatch({ type: 'TOGGLE_TREND', id })
    },
    [dispatch],
  )

  const handleGenerate = useCallback(() => {
    dispatch({ type: 'GENERATE_TOPICS' })
  }, [dispatch])

  const boardLabel =
    TREND_BOARD_TABS.find((t) => t.id === board)?.label ?? '热点'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, color: 'var(--color-text)', letterSpacing: '-0.02em' }}>热点选题</h1>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--color-text-secondary)' }}>
            总榜 / 平台榜 / 行业榜多榜切换，最多勾选 3 条（可跨榜）生成选题
          </p>
        </div>
        <StatusBadge variant={selectedTrendIds.length > 0 ? 'success' : 'neutral'}>
          已选 {selectedTrendIds.length}/3
        </StatusBadge>
      </div>

      <section style={sectionStyle}>
        <div
          style={{
            display: 'flex',
            gap: 4,
            padding: '0 12px',
            borderBottom: '1px solid var(--color-border)',
            background: 'var(--color-surface)',
          }}
          role="tablist"
          aria-label="榜单类型"
        >
          {TREND_BOARD_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={board === tab.id}
              style={tabStyle(board === tab.id)}
              onClick={() => setBoard(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {board === 'platform' && (
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 8,
              padding: '12px 16px',
              borderBottom: '1px solid var(--color-border)',
              background: 'var(--color-bg)',
            }}
          >
            {PLATFORM_BOARD_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                style={chipStyle(platformKey === tab.key)}
                onClick={() => setPlatformKey(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        <div style={sectionHeaderStyle}>
          <span style={{ fontSize: 15, fontWeight: 600 }}>
            {boardLabel}
            {board === 'platform'
              ? ` · ${PLATFORM_BOARD_TABS.find((p) => p.key === platformKey)?.label}`
              : ''}
            <span
              style={{
                marginLeft: 8,
                fontSize: 13,
                fontWeight: 400,
                color: 'var(--color-text-secondary)',
              }}
            >
              {visibleTrends.length} 条
            </span>
          </span>
          <LoadingButton onClick={handleGenerate}>生成选题</LoadingButton>
        </div>

        {visibleTrends.length === 0 ? (
          <div
            style={{
              padding: '28px 16px',
              textAlign: 'center',
              fontSize: 13,
              color: 'var(--color-text-secondary)',
            }}
          >
            当前榜单暂无热点，请切换其它平台或榜单
          </div>
        ) : (
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={{ ...thStyle, width: 44 }} aria-label="选择" />
                <th style={{ ...thStyle, width: 56 }}>排名</th>
                <th style={thStyle}>标题</th>
                <th style={{ ...thStyle, width: 100 }}>来源</th>
                <th style={{ ...thStyle, width: 80 }}>热度</th>
                <th style={{ ...thStyle, width: 100 }}>匹配分</th>
              </tr>
            </thead>
            <tbody>
              {visibleTrends.map((trend, index) => {
                const checked = selectedTrendIds.includes(trend.id)
                const disabled = !checked && atMaxSelection
                return (
                  <tr key={trend.id} style={disabled ? { opacity: 0.55 } : undefined}>
                    <td style={tdStyle}>
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={disabled}
                        onChange={() => handleToggle(trend.id)}
                        aria-label={`选择热点：${trend.title}`}
                        style={{
                          width: 16,
                          height: 16,
                          cursor: disabled ? 'not-allowed' : 'pointer',
                        }}
                      />
                    </td>
                    <td
                      style={{
                        ...tdStyle,
                        fontWeight: 600,
                        color:
                          index < 3 ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                      }}
                    >
                      {index + 1}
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
        )}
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
