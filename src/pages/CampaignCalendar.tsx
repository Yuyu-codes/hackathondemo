import { useMemo, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { StatusBadge } from '../components/StatusBadge'
import { useDemo } from '../store/DemoContext'
import type { Platform, PlatformAccount, Post, PostStatus } from '../types'

const DAY_LABELS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'] as const

const FIXED_PLATFORMS: { platform: Platform; label: string }[] = [
  { platform: 'wechat', label: '公众号' },
  { platform: 'douyin', label: '抖音' },
  { platform: 'xiaohongshu', label: '小红书' },
  { platform: 'weibo', label: '微博' },
  { platform: 'zhihu', label: '知乎' },
  { platform: 'industry', label: '行业媒体' },
]

const STATUS_LABEL: Record<PostStatus, string> = {
  draft: '草稿',
  scheduled: '已排期',
  published: '已发布',
}

function statusVariant(status: PostStatus): 'neutral' | 'warning' | 'success' {
  if (status === 'published') return 'success'
  if (status === 'scheduled') return 'warning'
  return 'neutral'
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

const smallBtnStyle: CSSProperties = {
  padding: '4px 10px',
  fontSize: 12,
  fontWeight: 500,
  border: '1px solid var(--color-border)',
  borderRadius: 4,
  background: 'var(--color-surface)',
  color: 'var(--color-text)',
}

const primarySmallBtnStyle: CSSProperties = {
  ...smallBtnStyle,
  border: 'none',
  borderRadius: 10,
  fontWeight: 700,
  background: 'var(--color-primary)',
  color: '#fff',
  boxShadow: '0 4px 10px #e8784a35',
}

const selectStyle: CSSProperties = {
  padding: '6px 8px',
  border: '1px solid var(--color-border)',
  borderRadius: 4,
  fontSize: 13,
  fontFamily: 'inherit',
  background: 'var(--color-surface)',
  color: 'var(--color-text)',
  minWidth: 160,
}

export default function CampaignCalendar() {
  const { state, dispatch } = useDemo()
  const { posts, accounts } = state
  const [selectedDraftId, setSelectedDraftId] = useState<string | null>(null)
  const [publishTarget, setPublishTarget] = useState<{
    postId: string
    platform: Platform
    autoScheduleTuesday: boolean
  } | null>(null)
  const [selectedAccountId, setSelectedAccountId] = useState('')
  const [publishHint, setPublishHint] = useState<string | null>(null)

  const [selectedDayIndex, setSelectedDayIndex] = useState<number | null>(null)

  const platforms = useMemo(() => {
    if (posts.length === 0) return FIXED_PLATFORMS
    const seen = new Set<Platform>()
    const fromPosts: { platform: Platform; label: string }[] = []
    for (const p of posts) {
      if (seen.has(p.platform)) continue
      seen.add(p.platform)
      fromPosts.push({ platform: p.platform, label: p.platformLabel })
    }
    return fromPosts.length > 0 ? fromPosts : FIXED_PLATFORMS
  }, [posts])

  const drafts = posts.filter((p) => p.status === 'draft')
  const scheduledCount = posts.filter((p) => p.status === 'scheduled').length
  const publishedCount = posts.filter((p) => p.status === 'published').length

  const selectedDraft =
    drafts.find((p) => p.id === selectedDraftId) ?? drafts[0] ?? null

  const eligibleAccounts: PlatformAccount[] = useMemo(() => {
    if (!publishTarget) return []
    return accounts.filter(
      (a) => a.platform === publishTarget.platform && a.status === 'active',
    )
  }, [accounts, publishTarget])

  const dayAgenda = useMemo(() => {
    if (selectedDayIndex === null) return []
    return posts
      .filter(
        (p) =>
          p.dayIndex === selectedDayIndex &&
          (p.status === 'scheduled' || p.status === 'published'),
      )
      .sort((a, b) => a.platformLabel.localeCompare(b.platformLabel, 'zh-CN'))
  }, [posts, selectedDayIndex])

  const postAt = (platform: Platform, dayIndex: number): Post | undefined =>
    posts.find((p) => p.platform === platform && p.dayIndex === dayIndex)

  const schedule = (postId: string, dayIndex: number) => {
    dispatch({ type: 'SCHEDULE_POST', postId, dayIndex })
  }

  const openPublish = (post: Post, autoScheduleTuesday: boolean) => {
    setPublishHint(null)
    const eligible = accounts.filter(
      (a) => a.platform === post.platform && a.status === 'active',
    )
    if (eligible.length === 0) {
      setPublishHint(`「${post.platformLabel}」暂无启用账号，请先到平台账号页添加`)
      setPublishTarget(null)
      return
    }
    setPublishTarget({
      postId: post.id,
      platform: post.platform,
      autoScheduleTuesday,
    })
    setSelectedAccountId(eligible.length === 1 ? eligible[0].id : '')
  }

  const confirmPublish = () => {
    if (!publishTarget) return
    if (!selectedAccountId) {
      setPublishHint('请先选择发布账号')
      return
    }
    if (publishTarget.autoScheduleTuesday) {
      const post = posts.find((p) => p.id === publishTarget.postId)
      if (post && post.dayIndex === undefined) {
        schedule(publishTarget.postId, 1)
      }
    }
    dispatch({
      type: 'PUBLISH_POST',
      postId: publishTarget.postId,
      accountId: selectedAccountId,
    })
    setPublishTarget(null)
    setSelectedAccountId('')
    setPublishHint(null)
  }

  const cancelPublish = () => {
    setPublishTarget(null)
    setSelectedAccountId('')
    setPublishHint(null)
  }

  const handleEmptyCellClick = (dayIndex: number, platform: Platform) => {
    if (!selectedDraft) return
    if (selectedDraft.platform !== platform) return
    schedule(selectedDraft.id, dayIndex)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, color: 'var(--color-text)', letterSpacing: '-0.02em' }}>宣发日历</h1>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--color-text-secondary)' }}>
            将矩阵内容排入本周日程，模拟发布时需选择平台账号
          </p>
        </div>
        <StatusBadge variant={publishedCount > 0 ? 'success' : posts.length > 0 ? 'warning' : 'neutral'}>
          {posts.length === 0
            ? '暂无内容'
            : `已排期 ${scheduledCount} · 已发布 ${publishedCount}`}
        </StatusBadge>
      </div>

      {publishHint && (
        <div
          style={{
            padding: '10px 14px',
            borderRadius: 8,
            border: '1px solid var(--color-border)',
            background: 'var(--color-primary-soft)',
            fontSize: 13,
            color: 'var(--color-text)',
          }}
        >
          {publishHint}
          {publishHint.includes('平台账号') && (
            <>
              {' · '}
              <Link to="/accounts" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
                去添加
              </Link>
            </>
          )}
        </div>
      )}

      {publishTarget && (
        <section style={sectionStyle}>
          <div style={sectionHeaderStyle}>
            <span style={{ fontSize: 15, fontWeight: 600 }}>选择发布账号</span>
            <button type="button" style={smallBtnStyle} onClick={cancelPublish}>
              取消
            </button>
          </div>
          <div
            style={{
              padding: 16,
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 12,
            }}
          >
            {eligibleAccounts.length === 0 ? (
              <span style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
                无可用启用账号，请先到
                <Link to="/accounts" style={{ color: 'var(--color-primary)', margin: '0 4px' }}>
                  平台账号
                </Link>
                添加
              </span>
            ) : (
              <>
                <select
                  style={selectStyle}
                  value={selectedAccountId}
                  onChange={(e) => setSelectedAccountId(e.target.value)}
                >
                  <option value="">请选择账号</option>
                  {eligibleAccounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.accountName}
                      {a.note ? `（${a.note}）` : ''}
                    </option>
                  ))}
                </select>
                <button type="button" style={primarySmallBtnStyle} onClick={confirmPublish}>
                  确认发布
                </button>
              </>
            )}
          </div>
        </section>
      )}

      {posts.length === 0 ? (
        <section style={sectionStyle}>
          <div
            style={{
              padding: '28px 16px',
              textAlign: 'center',
              fontSize: 13,
              color: 'var(--color-text-secondary)',
            }}
          >
            请先在「矩阵工坊」生成内容，再回到此处排期与发布
          </div>
        </section>
      ) : (
        <>
          {drafts.length > 0 && (
            <section style={sectionStyle}>
              <div
                style={{
                  ...sectionHeaderStyle,
                  padding: '10px 14px',
                }}
              >
                <span style={{ fontSize: 14, fontWeight: 600 }}>待排期草稿</span>
                <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
                  下拉选择排期日，或选中后点击网格空格
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {drafts.map((post) => {
                  const isSelected = selectedDraft?.id === post.id
                  return (
                    <div
                      key={post.id}
                      onClick={() => setSelectedDraftId(post.id)}
                      style={{
                        display: 'flex',
                        flexWrap: 'nowrap',
                        alignItems: 'center',
                        gap: 8,
                        padding: '6px 14px',
                        borderBottom: '1px solid var(--color-border)',
                        cursor: 'pointer',
                        background: isSelected ? 'var(--color-primary-soft)' : undefined,
                        minHeight: 36,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 12,
                          color: 'var(--color-text-secondary)',
                          flexShrink: 0,
                          width: 56,
                        }}
                      >
                        {post.platformLabel}
                      </span>
                      <span
                        style={{
                          fontSize: 13,
                          fontWeight: 500,
                          flex: 1,
                          minWidth: 0,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                        title={post.title}
                      >
                        {post.title}
                      </span>
                      <StatusBadge variant="neutral">草稿</StatusBadge>
                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'nowrap',
                          alignItems: 'center',
                          gap: 6,
                          flexShrink: 0,
                        }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <select
                          aria-label={`为「${post.title}」选择排期日`}
                          style={{
                            ...selectStyle,
                            minWidth: 108,
                            padding: '3px 6px',
                            fontSize: 12,
                          }}
                          value=""
                          onChange={(e) => {
                            const dayIndex = Number(e.target.value)
                            if (Number.isNaN(dayIndex)) return
                            schedule(post.id, dayIndex)
                            e.target.value = ''
                          }}
                        >
                          <option value="" disabled>
                            选择排期日
                          </option>
                          {DAY_LABELS.map((label, dayIndex) => (
                            <option key={label} value={dayIndex}>
                              {label}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          style={{
                            ...primarySmallBtnStyle,
                            padding: '3px 8px',
                            fontSize: 12,
                          }}
                          onClick={() =>
                            openPublish(post, post.dayIndex === undefined)
                          }
                        >
                          {post.dayIndex === undefined ? '发布到周二' : '模拟发布'}
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          )}

          <div
            className="calendar-with-agenda"
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1fr) 260px',
              gap: 12,
              alignItems: 'stretch',
            }}
          >
            <section style={sectionStyle}>
              <div style={sectionHeaderStyle}>
                <span style={{ fontSize: 15, fontWeight: 600 }}>本周排期</span>
                <span style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
                  {selectedDraft
                    ? `已选「${selectedDraft.platformLabel}」草稿，点击对应行空格排期`
                    : '点击日程或表头查看当日详情'}
                </span>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table
                  style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    fontSize: 13,
                    tableLayout: 'fixed',
                    minWidth: 640,
                  }}
                >
                  <thead>
                    <tr>
                      <th
                        style={{
                          ...headerCellStyle,
                          width: 72,
                          position: 'sticky',
                          left: 0,
                          zIndex: 1,
                        }}
                      >
                        平台
                      </th>
                      {DAY_LABELS.map((label, dayIndex) => (
                        <th
                          key={label}
                          style={{
                            ...headerCellStyle,
                            cursor: 'pointer',
                            background:
                              selectedDayIndex === dayIndex
                                ? 'var(--color-primary-soft)'
                                : headerCellStyle.background,
                            color:
                              selectedDayIndex === dayIndex
                                ? 'var(--color-primary)'
                                : headerCellStyle.color,
                          }}
                          onClick={() => setSelectedDayIndex(dayIndex)}
                          title={`查看${label}日程`}
                        >
                          {label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {platforms.map(({ platform, label }) => (
                      <tr key={platform}>
                        <td
                          style={{
                            ...bodyCellStyle,
                            fontWeight: 600,
                            background: 'var(--color-surface)',
                            position: 'sticky',
                            left: 0,
                            zIndex: 1,
                          }}
                        >
                          {label}
                        </td>
                        {DAY_LABELS.map((_, dayIndex) => {
                          const post = postAt(platform, dayIndex)
                          const canDrop =
                            !post &&
                            selectedDraft !== null &&
                            selectedDraft.platform === platform
                          const daySelected = selectedDayIndex === dayIndex
                          return (
                            <td
                              key={dayIndex}
                              onClick={() => {
                                if (post) {
                                  setSelectedDayIndex(dayIndex)
                                  return
                                }
                                if (canDrop) {
                                  handleEmptyCellClick(dayIndex, platform)
                                  setSelectedDayIndex(dayIndex)
                                } else {
                                  setSelectedDayIndex(dayIndex)
                                }
                              }}
                              style={{
                                ...bodyCellStyle,
                                verticalAlign: 'top',
                                minHeight: 64,
                                height: 72,
                                cursor: post || canDrop ? 'pointer' : 'pointer',
                                background: daySelected
                                  ? 'var(--color-primary-soft)'
                                  : canDrop
                                    ? 'rgba(230, 244, 241, 0.5)'
                                    : undefined,
                              }}
                            >
                              {post ? (
                                <CellPost
                                  post={post}
                                  selected={daySelected}
                                  onPublish={() => openPublish(post, false)}
                                />
                              ) : (
                                <span
                                  style={{
                                    color: 'var(--color-text-secondary)',
                                    fontSize: 12,
                                    opacity: canDrop ? 0.9 : 0.45,
                                  }}
                                >
                                  {canDrop ? '点击排期' : '—'}
                                </span>
                              )}
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <aside style={{ ...sectionStyle, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
              <div style={{ ...sectionHeaderStyle, padding: '10px 12px' }}>
                <span style={{ fontSize: 14, fontWeight: 600 }}>
                  {selectedDayIndex === null
                    ? '当日日程'
                    : `${DAY_LABELS[selectedDayIndex]}日程`}
                </span>
                {selectedDayIndex !== null && (
                  <button
                    type="button"
                    style={{ ...smallBtnStyle, padding: '2px 8px', fontSize: 12 }}
                    onClick={() => setSelectedDayIndex(null)}
                  >
                    清除
                  </button>
                )}
              </div>
              <div style={{ padding: '10px 12px', flex: 1, overflowY: 'auto' }}>
                {selectedDayIndex === null ? (
                  <div
                    style={{
                      fontSize: 12,
                      color: 'var(--color-text-secondary)',
                      lineHeight: 1.6,
                    }}
                  >
                    点击日历中的日程或表头星期，在此查看当天全部排期。
                  </div>
                ) : dayAgenda.length === 0 ? (
                  <div
                    style={{
                      fontSize: 12,
                      color: 'var(--color-text-secondary)',
                      lineHeight: 1.6,
                    }}
                  >
                    {DAY_LABELS[selectedDayIndex]}暂无已排期内容。
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {dayAgenda.map((post) => (
                      <div
                        key={post.id}
                        style={{
                          border: '1px solid var(--color-border)',
                          borderRadius: 6,
                          padding: '8px 10px',
                          background: 'var(--color-bg)',
                        }}
                      >
                        <div
                          style={{
                            fontSize: 11,
                            color: 'var(--color-text-secondary)',
                            marginBottom: 4,
                          }}
                        >
                          {post.platformLabel}
                        </div>
                        <div
                          style={{
                            fontSize: 13,
                            fontWeight: 600,
                            lineHeight: 1.4,
                            marginBottom: 6,
                          }}
                        >
                          {post.title}
                        </div>
                        {post.accountName && (
                          <div
                            style={{
                              fontSize: 11,
                              color: 'var(--color-primary)',
                              marginBottom: 6,
                            }}
                          >
                            @{post.accountName}
                          </div>
                        )}
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 6,
                          }}
                        >
                          <StatusBadge variant={statusVariant(post.status)}>
                            {STATUS_LABEL[post.status]}
                          </StatusBadge>
                          {post.status !== 'published' && (
                            <button
                              type="button"
                              style={{
                                ...primarySmallBtnStyle,
                                padding: '2px 8px',
                                fontSize: 11,
                              }}
                              onClick={() => openPublish(post, false)}
                            >
                              模拟发布
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </aside>
          </div>
        </>
      )}
    </div>
  )
}

const headerCellStyle: CSSProperties = {
  textAlign: 'left',
  padding: '10px 8px',
  fontWeight: 600,
  color: 'var(--color-text-secondary)',
  borderBottom: '1px solid var(--color-border)',
  background: 'var(--color-bg)',
}

const bodyCellStyle: CSSProperties = {
  padding: '6px',
  borderBottom: '1px solid var(--color-border)',
  borderRight: '1px solid var(--color-border)',
  color: 'var(--color-text)',
  height: 72,
}

function CellPost({
  post,
  selected,
  onPublish,
}: {
  post: Post
  selected?: boolean
  onPublish: () => void
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <div
        style={{
          fontWeight: selected ? 600 : 500,
          fontSize: 12,
          lineHeight: 1.35,
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}
      >
        {post.title}
      </div>
      {post.accountName && (
        <span style={{ fontSize: 10, color: 'var(--color-primary)' }}>@{post.accountName}</span>
      )}
      <StatusBadge variant={statusVariant(post.status)}>
        {STATUS_LABEL[post.status]}
      </StatusBadge>
      {post.status !== 'published' && (
        <button
          type="button"
          style={{ ...primarySmallBtnStyle, padding: '2px 6px', fontSize: 11 }}
          onClick={(e) => {
            e.stopPropagation()
            onPublish()
          }}
        >
          模拟发布
        </button>
      )}
    </div>
  )
}
