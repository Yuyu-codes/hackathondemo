import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { LoadingButton } from '../components/LoadingButton'
import { StatusBadge, scoreVariant } from '../components/StatusBadge'
import { useDemo } from '../store/DemoContext'
import type { Post } from '../types'

const GENERATE_DELAY_MS = 800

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

export default function MatrixWorkshop() {
  const { state, dispatch } = useDemo()
  const { topics, posts } = state

  const [generating, setGenerating] = useState(false)
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null)
  const [flashPostId, setFlashPostId] = useState<string | null>(null)

  const timerRef = useRef<number | null>(null)
  const flashTimerRef = useRef<number | null>(null)
  const generatingRef = useRef(false)
  const prevPostsLenRef = useRef(posts.length)

  const selectedPost = posts.find((p) => p.id === selectedPostId) ?? null
  const usingDefaultTopics = topics.length === 0

  const cancelGenerateTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
    generatingRef.current = false
    setGenerating(false)
  }, [])

  const cancelFlashTimer = useCallback(() => {
    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current)
      flashTimerRef.current = null
    }
  }, [])

  const handleGenerate = useCallback(() => {
    if (generatingRef.current) return

    generatingRef.current = true
    setGenerating(true)

    timerRef.current = window.setTimeout(() => {
      if (!generatingRef.current) return
      timerRef.current = null
      generatingRef.current = false
      setGenerating(false)
      dispatch({ type: 'GENERATE_POSTS' })
    }, GENERATE_DELAY_MS)
  }, [dispatch])

  const handleFixCompliance = useCallback(
    (postId: string) => {
      dispatch({ type: 'FIX_COMPLIANCE', postId })
      cancelFlashTimer()
      setFlashPostId(postId)
      flashTimerRef.current = window.setTimeout(() => {
        flashTimerRef.current = null
        setFlashPostId((current) => (current === postId ? null : current))
      }, 450)
    },
    [dispatch, cancelFlashTimer],
  )

  useEffect(
    () => () => {
      cancelGenerateTimer()
      cancelFlashTimer()
    },
    [cancelGenerateTimer, cancelFlashTimer],
  )

  useEffect(() => {
    const resetDuringGenerate = generatingRef.current && posts.length === 0
    const resetAfterComplete =
      prevPostsLenRef.current > 0 && posts.length === 0

    if (resetDuringGenerate || resetAfterComplete) {
      cancelGenerateTimer()
      cancelFlashTimer()
      setSelectedPostId(null)
      setFlashPostId(null)
    }

    if (selectedPostId && !posts.some((p) => p.id === selectedPostId)) {
      setSelectedPostId(null)
    }

    prevPostsLenRef.current = posts.length
  }, [posts, selectedPostId, cancelGenerateTimer, cancelFlashTimer])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>矩阵工坊</h1>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--color-text-secondary)' }}>
            基于选题一键生成多平台内容，并完成合规改写
          </p>
        </div>
        <StatusBadge variant={posts.length > 0 ? 'success' : 'neutral'}>
          {posts.length > 0 ? `已生成 ${posts.length} 条` : '待生成'}
        </StatusBadge>
      </div>

      <section style={sectionStyle}>
        <div style={sectionHeaderStyle}>
          <span style={{ fontSize: 15, fontWeight: 600 }}>当前选题</span>
          <span style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
            {usingDefaultTopics ? '未选题时将使用默认选题' : `共 ${topics.length} 条`}
          </span>
        </div>
        {usingDefaultTopics ? (
          <div
            style={{
              padding: '14px 16px',
              fontSize: 13,
              color: 'var(--color-text-secondary)',
            }}
          >
            尚未从热点雷达生成选题。点击「一键生成矩阵」将按默认选题输出 6 平台内容。
          </div>
        ) : (
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={thStyle}>标题</th>
                <th style={thStyle}>切入角度</th>
                <th style={{ ...thStyle, width: 90 }}>匹配分</th>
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
                    <StatusBadge variant={scoreVariant(topic.matchScore)}>
                      {topic.matchScore}
                    </StatusBadge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section style={sectionStyle}>
        <div style={sectionHeaderStyle}>
          <span style={{ fontSize: 15, fontWeight: 600 }}>内容矩阵</span>
          <LoadingButton loading={generating} onClick={handleGenerate}>
            一键生成矩阵
          </LoadingButton>
        </div>

        {posts.length === 0 ? (
          <div
            style={{
              padding: '28px 16px',
              textAlign: 'center',
              fontSize: 13,
              color: 'var(--color-text-secondary)',
            }}
          >
            点击「一键生成矩阵」生成公众号、抖音、小红书、微博、知乎、行业稿内容
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: selectedPost ? '1fr 1fr' : '1fr',
              gap: 0,
              minHeight: 280,
            }}
          >
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={{ ...thStyle, width: 100 }}>平台</th>
                  <th style={thStyle}>标题</th>
                  <th style={{ ...thStyle, width: 100 }}>合规分</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((post) => {
                  const isSelected = post.id === selectedPostId
                  const isLow = post.complianceScore < 80
                  return (
                    <tr
                      key={post.id}
                      onClick={() => setSelectedPostId(post.id)}
                      style={{
                        cursor: 'pointer',
                        background: isSelected ? 'var(--color-primary-soft)' : undefined,
                      }}
                    >
                      <td style={tdStyle}>{post.platformLabel}</td>
                      <td style={{ ...tdStyle, fontWeight: isSelected ? 600 : 400 }}>
                        {post.title}
                      </td>
                      <td style={tdStyle}>
                        <span
                          className={flashPostId === post.id ? 'score-flash' : undefined}
                          style={{ display: 'inline-block' }}
                        >
                          <StatusBadge variant={isLow ? 'danger' : 'success'}>
                            {post.complianceScore}
                          </StatusBadge>
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>

            {selectedPost && (
              <PostDetailPanel post={selectedPost} onFix={handleFixCompliance} flash={flashPostId === selectedPost.id} />
            )}
          </div>
        )}
      </section>
    </div>
  )
}

function PostDetailPanel({
  post,
  onFix,
  flash,
}: {
  post: Post
  onFix: (postId: string) => void
  flash: boolean
}) {
  const isLow = post.complianceScore < 80
  const hasIssues = post.complianceIssues.length > 0

  return (
    <div
      style={{
        borderLeft: '1px solid var(--color-border)',
        padding: '14px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        background: 'var(--color-surface)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
        <div>
          <div style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginBottom: 4 }}>
            {post.platformLabel}
          </div>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600, lineHeight: 1.4 }}>
            {post.title}
          </h2>
        </div>
        <span className={flash ? 'score-flash' : undefined} style={{ display: 'inline-block', flexShrink: 0 }}>
          <StatusBadge variant={isLow ? 'danger' : 'success'}>
            合规 {post.complianceScore}
          </StatusBadge>
        </span>
      </div>

      {post.script ? (
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>分镜脚本</div>
          <div
            style={{
              fontSize: 13,
              color: 'var(--color-text-secondary)',
              marginBottom: 10,
              padding: '8px 10px',
              background: 'var(--color-bg)',
              borderRadius: 6,
            }}
          >
            钩子：{post.script.hook}
          </div>
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={thStyle}>画面</th>
                <th style={thStyle}>旁白</th>
                <th style={{ ...thStyle, width: 64 }}>时长</th>
              </tr>
            </thead>
            <tbody>
              {post.script.shots.map((shot, index) => (
                <tr key={`${shot.scene}-${index}`}>
                  <td style={tdStyle}>{shot.scene}</td>
                  <td style={{ ...tdStyle, color: 'var(--color-text-secondary)' }}>{shot.line}</td>
                  <td style={{ ...tdStyle, color: 'var(--color-text-secondary)' }}>{shot.duration}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>正文</div>
          <div
            style={{
              fontSize: 14,
              lineHeight: 1.7,
              whiteSpace: 'pre-wrap',
              color: 'var(--color-text)',
            }}
          >
            {post.body}
          </div>
        </div>
      )}

      {hashtagsBlock(post)}

      {(isLow || hasIssues) && (
        <div
          style={{
            borderTop: '1px solid var(--color-border)',
            paddingTop: 12,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 600 }}>合规哨兵</div>
          {hasIssues ? (
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: 'var(--color-danger)' }}>
              {post.complianceIssues.map((issue) => (
                <li key={issue.rule} style={{ marginBottom: 4 }}>
                  {issue.rule} — 建议：{issue.suggestion}
                </li>
              ))}
            </ul>
          ) : (
            <div style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>暂无合规问题</div>
          )}
          {isLow && (
            <div>
              <LoadingButton onClick={() => onFix(post.id)}>一键改写</LoadingButton>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function hashtagsBlock(post: Post) {
  if (!post.hashtags?.length) return null
  return (
    <div style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
      {post.hashtags.join(' ')}
    </div>
  )
}
