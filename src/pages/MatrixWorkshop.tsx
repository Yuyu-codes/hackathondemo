import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { LoadingButton } from '../components/LoadingButton'
import { RichTextEditor, isHtmlContent } from '../components/RichTextEditor'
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

const inputStyle: CSSProperties = {
  width: '100%',
  padding: '8px 10px',
  border: '1px solid var(--color-border)',
  borderRadius: 6,
  fontSize: 14,
  fontFamily: 'inherit',
  background: 'var(--color-surface)',
  color: 'var(--color-text)',
}

const smallBtnStyle: CSSProperties = {
  padding: '6px 12px',
  fontSize: 13,
  fontWeight: 500,
  border: '1px solid var(--color-border)',
  borderRadius: 6,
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
  boxShadow: '0 6px 14px #e8784a40',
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
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, color: 'var(--color-text)', letterSpacing: '-0.02em' }}>内容创作</h1>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--color-text-secondary)' }}>
            生成多平台内容后，可在右侧操作台用富文本编辑并保存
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
            尚未从热点选题生成选题。点击「一键生成矩阵」将按默认选题输出 6 平台内容。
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
              gridTemplateColumns: selectedPost
                ? 'minmax(260px, 0.55fr) minmax(0, 1.45fr)'
                : '1fr',
              gap: 0,
              minHeight: 320,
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
              <ContentEditConsole
                post={selectedPost}
                flash={flashPostId === selectedPost.id}
                onFix={handleFixCompliance}
                onSave={(patch) =>
                  dispatch({ type: 'UPDATE_POST', postId: selectedPost.id, patch })
                }
              />
            )}
          </div>
        )}
      </section>
    </div>
  )
}

function ContentEditConsole({
  post,
  flash,
  onFix,
  onSave,
}: {
  post: Post
  flash: boolean
  onFix: (postId: string) => void
  onSave: (patch: {
    title: string
    body: string
    hashtags?: string[]
    script?: Post['script']
  }) => void
}) {
  const [editing, setEditing] = useState(false)
  const [editSession, setEditSession] = useState(0)
  const [title, setTitle] = useState(post.title)
  const [body, setBody] = useState(post.body)
  const [hashtagsText, setHashtagsText] = useState((post.hashtags ?? []).join(' '))
  const [hook, setHook] = useState(post.script?.hook ?? '')
  const [shots, setShots] = useState(post.script?.shots ?? [])

  const isLow = post.complianceScore < 80
  const hasIssues = post.complianceIssues.length > 0

  useEffect(() => {
    setEditing(false)
    setTitle(post.title)
    setBody(post.body)
    setHashtagsText((post.hashtags ?? []).join(' '))
    setHook(post.script?.hook ?? '')
    setShots(post.script?.shots ? structuredClone(post.script.shots) : [])
  }, [post.id])

  useEffect(() => {
    if (!editing) {
      setTitle(post.title)
      setBody(post.body)
      setHashtagsText((post.hashtags ?? []).join(' '))
      setHook(post.script?.hook ?? '')
      setShots(post.script?.shots ? structuredClone(post.script.shots) : [])
    }
  }, [post, editing])

  const startEdit = () => {
    setTitle(post.title)
    setBody(post.body)
    setHashtagsText((post.hashtags ?? []).join(' '))
    setHook(post.script?.hook ?? '')
    setShots(post.script?.shots ? structuredClone(post.script.shots) : [])
    setEditSession((n) => n + 1)
    setEditing(true)
  }

  const cancelEdit = () => {
    setEditing(false)
    setTitle(post.title)
    setBody(post.body)
    setHashtagsText((post.hashtags ?? []).join(' '))
    setHook(post.script?.hook ?? '')
    setShots(post.script?.shots ? structuredClone(post.script.shots) : [])
  }

  const save = () => {
    const tags = hashtagsText
      .split(/[\s,，]+/)
      .map((t) => t.trim())
      .filter(Boolean)
    onSave({
      title: title.trim() || post.title,
      body,
      hashtags: tags.length ? tags : undefined,
      script: post.script
        ? {
            hook: hook.trim() || post.script.hook,
            shots: shots.map((s) => ({
              scene: s.scene,
              line: s.line,
              duration: s.duration,
            })),
          }
        : undefined,
    })
    setEditing(false)
  }

  return (
    <div
      style={{
        borderLeft: '1px solid var(--color-border)',
        padding: '14px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        background: 'var(--color-surface)',
        minWidth: 0,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginBottom: 4 }}>
            {post.platformLabel} · 内容操作台
          </div>
          {editing ? (
            <input
              style={{ ...inputStyle, fontWeight: 600, fontSize: 15 }}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              aria-label="标题"
            />
          ) : (
            <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600, lineHeight: 1.4 }}>
              {post.title}
            </h2>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <span className={flash ? 'score-flash' : undefined} style={{ display: 'inline-block' }}>
            <StatusBadge variant={isLow ? 'danger' : 'success'}>
              合规 {post.complianceScore}
            </StatusBadge>
          </span>
          {!editing ? (
            <button type="button" style={primaryBtnStyle} onClick={startEdit}>
              编辑
            </button>
          ) : (
            <>
              <button type="button" style={smallBtnStyle} onClick={cancelEdit}>
                取消
              </button>
              <button type="button" style={primaryBtnStyle} onClick={save}>
                保存
              </button>
            </>
          )}
        </div>
      </div>

      {post.script ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontSize: 13, fontWeight: 600 }}>分镜脚本</div>
          {editing ? (
            <>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 }}>
                <span style={{ color: 'var(--color-text-secondary)' }}>3 秒钩子</span>
                <input style={inputStyle} value={hook} onChange={(e) => setHook(e.target.value)} />
              </label>
              <div style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
                旁白可用富文本润色（每镜独立）
              </div>
              {shots.map((shot, index) => (
                <div
                  key={`${index}-${shot.scene}`}
                  style={{
                    border: '1px solid var(--color-border)',
                    borderRadius: 8,
                    padding: 10,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 80px', gap: 8 }}>
                    <input
                      style={inputStyle}
                      value={shot.scene}
                      onChange={(e) => {
                        const next = [...shots]
                        next[index] = { ...next[index], scene: e.target.value }
                        setShots(next)
                      }}
                      placeholder="画面"
                    />
                    <input
                      style={inputStyle}
                      value={shot.duration}
                      onChange={(e) => {
                        const next = [...shots]
                        next[index] = { ...next[index], duration: e.target.value }
                        setShots(next)
                      }}
                      placeholder="时长"
                    />
                  </div>
                  <RichTextEditor
                    contentKey={`${post.id}-shot-${index}-${editSession}`}
                    value={shot.line}
                    onChange={(html) => {
                      const next = [...shots]
                      next[index] = { ...next[index], line: html }
                      setShots(next)
                    }}
                    placeholder="旁白台词…"
                    minHeight={88}
                  />
                </div>
              ))}
            </>
          ) : (
            <>
              <div
                style={{
                  fontSize: 13,
                  color: 'var(--color-text-secondary)',
                  marginBottom: 4,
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
                      <td style={{ ...tdStyle, color: 'var(--color-text-secondary)' }}>
                        {isHtmlContent(shot.line) ? (
                          <div
                            className="rich-text-preview"
                            dangerouslySetInnerHTML={{ __html: shot.line }}
                          />
                        ) : (
                          shot.line
                        )}
                      </td>
                      <td style={{ ...tdStyle, color: 'var(--color-text-secondary)' }}>
                        {shot.duration}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </div>
      ) : (
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
            {editing ? '正文（富文本）' : '正文'}
          </div>
          {editing ? (
            <RichTextEditor
              contentKey={`${post.id}-body-${editSession}`}
              value={body}
              onChange={setBody}
              placeholder="编辑平台正文…"
              minHeight={220}
            />
          ) : isHtmlContent(post.body) ? (
            <div
              className="rich-text-preview"
              dangerouslySetInnerHTML={{ __html: post.body }}
            />
          ) : (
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
          )}
        </div>
      )}

      {(editing || (post.hashtags && post.hashtags.length > 0)) && (
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>标签</div>
          {editing ? (
            <input
              style={inputStyle}
              value={hashtagsText}
              onChange={(e) => setHashtagsText(e.target.value)}
              placeholder="#标签 空格分隔"
            />
          ) : (
            <div style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
              {(post.hashtags ?? []).join(' ')}
            </div>
          )}
        </div>
      )}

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
          {isLow && !editing && (
            <div>
              <LoadingButton onClick={() => onFix(post.id)}>一键改写</LoadingButton>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
