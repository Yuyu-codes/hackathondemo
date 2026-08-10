import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

type ChatRole = 'user' | 'assistant'

type ChatMessage = {
  id: string
  role: ChatRole
  text: string
}

const QUICK_PROMPTS = [
  { label: '怎么用素材库？', path: '/knowledge' },
  { label: '热点选题怎么选？', path: '/trends' },
  { label: '如何内容创作？', path: '/matrix' },
  { label: '账号与发布', path: '/accounts' },
  { label: '看效果看板', path: '/dashboard' },
  { label: '舆情怎么看？', path: '/sentiment' },
] as const

const FAB_SIZE = 52
const PANEL_WIDTH = 360
const PANEL_HEIGHT = 480
const GAP = 12
const MARGIN = 8
const DRAG_THRESHOLD = 5
const STORAGE_KEY = 'matrix-agent-fab-pos'

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n))
}

function defaultPos() {
  if (typeof window === 'undefined') return { x: 24, y: 24 }
  return {
    x: window.innerWidth - FAB_SIZE - 24,
    y: window.innerHeight - FAB_SIZE - 24,
  }
}

function loadPos(): { x: number; y: number } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultPos()
    const parsed = JSON.parse(raw) as { x?: number; y?: number }
    if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
      return {
        x: clamp(parsed.x, MARGIN, window.innerWidth - FAB_SIZE - MARGIN),
        y: clamp(parsed.y, MARGIN, window.innerHeight - FAB_SIZE - MARGIN),
      }
    }
  } catch {
    /* ignore */
  }
  return defaultPos()
}

function mockReply(input: string, path: string): string {
  const q = input.toLowerCase()
  if (/知识库|素材|事实表|上传/.test(q)) {
    return '去「素材库」上传产品资料或填写文字描述，系统会抽出事实表，后续文案参数都以它为准，避免 AI 编造。需要的话我可以带你跳转。'
  }
  if (/热点|榜|选题|雷达/.test(q)) {
    return '「热点选题」支持总榜、平台榜、行业榜。勾选最多 3 条热点后点「生成选题」，可跨榜累计选择。'
  }
  if (/矩阵|工坊|生成|富文本|编辑|合规|创作/.test(q)) {
    return '在「内容创作」一键生成 6 平台内容；点开右侧操作台可富文本编辑标题/正文，合规分偏低时可用「一键改写」。'
  }
  if (/账号|密码|粉丝|发布/.test(q)) {
    return '「账号管理」可维护各平台账号；发布日历「模拟发布」必须选择同平台启用账号。点账号行的「数据」可看单账号看板。'
  }
  if (/日历|排期/.test(q)) {
    return '「发布日历」把草稿排到本周格子，模拟发布时选择账号，发布后格子会显示 @账号名。'
  }
  if (/看板|数据|复盘|图表|roi|效果/.test(q)) {
    return '「效果看板」有核心指标、近 7 日趋势、分平台柱状图与 ROI 条，还可生成 AI 复盘结论。'
  }
  if (/舆情|评论|情绪|负面|监测/.test(q)) {
    return '「舆情监测」可选择平台账号，一键 AI 拉取评论分析：看情绪分布、热词、负面率对比，并展开单条 AI 摘要。'
  }
  if (/你好|帮助|怎么用|演示/.test(q)) {
    return '我是声浪矩阵 Agent。可按链路演示：素材库 → 热点选题 → 内容创作 → 账号管理 → 发布日历 → 效果看板 → 舆情监测。点下方快捷语即可跳转。'
  }
  if (path.includes('matrix')) {
    return '当前在内容创作：先生成内容，再点某条打开操作台编辑。还有具体问题可以继续问我。'
  }
  if (path.includes('trends')) {
    return '当前在热点选题：切换总榜/平台榜/行业榜，勾选后生成选题即可。'
  }
  return '我可以协助演示各模块用法。试试问：素材库、热点选题、内容创作、账号发布、效果看板；或点快捷跳转。'
}

function panelPlacement(fab: { x: number; y: number }) {
  const vw = window.innerWidth
  const vh = window.innerHeight
  const panelW = Math.min(PANEL_WIDTH, vw - 32)
  const panelH = Math.min(PANEL_HEIGHT, vh - 120)

  let left = fab.x + FAB_SIZE - panelW
  left = clamp(left, MARGIN, vw - panelW - MARGIN)

  let top = fab.y - panelH - GAP
  if (top < MARGIN) {
    top = fab.y + FAB_SIZE + GAP
  }
  top = clamp(top, MARGIN, vh - panelH - MARGIN)

  return { left, top, width: panelW, height: panelH }
}

export function AgentAssistant() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [pos, setPos] = useState(defaultPos)
  const [dragging, setDragging] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: '你好，我是声浪矩阵 Agent。可解答演示流程，或一键跳转到对应工作台。按住图标可拖动位置。',
    },
  ])
  const listRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{
    pointerId: number
    startX: number
    startY: number
    origX: number
    origY: number
    moved: boolean
  } | null>(null)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    setPos(loadPos())
  }, [])

  useEffect(() => {
    const onResize = () => {
      setPos((p) => ({
        x: clamp(p.x, MARGIN, window.innerWidth - FAB_SIZE - MARGIN),
        y: clamp(p.y, MARGIN, window.innerHeight - FAB_SIZE - MARGIN),
      }))
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    if (!open) return
    const el = listRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages, open, busy])

  const persistPos = useCallback((next: { x: number; y: number }) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      /* ignore */
    }
  }, [])

  const onFabPointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origX: pos.x,
      origY: pos.y,
      moved: false,
    }
    setDragging(true)
  }

  const onFabPointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== e.pointerId) return
    const dx = e.clientX - drag.startX
    const dy = e.clientY - drag.startY
    if (!drag.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return
    drag.moved = true
    setPos({
      x: clamp(drag.origX + dx, MARGIN, window.innerWidth - FAB_SIZE - MARGIN),
      y: clamp(drag.origY + dy, MARGIN, window.innerHeight - FAB_SIZE - MARGIN),
    })
  }

  const onFabPointerUp = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== e.pointerId) return
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {
      /* ignore */
    }
    const wasDrag = drag.moved
    dragRef.current = null
    setDragging(false)
    if (wasDrag) {
      setPos((p) => {
        persistPos(p)
        return p
      })
      return
    }
    setOpen((v) => !v)
  }

  const pushAssistant = (text: string) => {
    setMessages((prev) => [
      ...prev,
      { id: `a-${Date.now()}`, role: 'assistant', text },
    ])
  }

  const ask = (text: string, jumpTo?: string) => {
    const trimmed = text.trim()
    if (!trimmed || busy) return
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text: trimmed },
    ])
    setInput('')
    setBusy(true)
    window.setTimeout(() => {
      const reply = mockReply(trimmed, location.pathname)
      pushAssistant(reply)
      setBusy(false)
      if (jumpTo) {
        window.setTimeout(() => navigate(jumpTo), 280)
      }
    }, 450)
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    ask(input)
  }

  const panel = open ? panelPlacement(pos) : null

  const fabStyle: CSSProperties = {
    position: 'fixed',
    left: pos.x,
    top: pos.y,
    zIndex: 10000,
    width: FAB_SIZE,
    height: FAB_SIZE,
    borderRadius: '50%',
    border: 'none',
    background: 'var(--gradient-brand)',
    color: '#fff',
    fontSize: 13,
    fontWeight: 700,
    boxShadow: dragging
      ? '0 12px 28px #e8784a66'
      : 'var(--shadow-fab)',
    cursor: dragging ? 'grabbing' : 'grab',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    letterSpacing: '0.02em',
    touchAction: 'none',
    userSelect: 'none',
    transition: dragging ? 'none' : 'box-shadow 0.15s ease',
  }

  return (
    <>
      {open && panel && (
        <div
          style={{
            position: 'fixed',
            left: panel.left,
            top: panel.top,
            zIndex: 10000,
            width: panel.width,
            height: panel.height,
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 16,
            boxShadow: '0 16px 40px #be123c22',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
          role="dialog"
          aria-label="声浪矩阵 Agent 助手"
          className="page-enter"
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 14px',
              borderBottom: '1px solid var(--color-border)',
              background: 'var(--color-primary-soft)',
            }}
          >
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-primary)' }}>
                Agent 助手
              </div>
              <div style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginTop: 2 }}>
                拖动圆标可改位置 · 本地模拟回复
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="关闭助手"
              style={{
                border: '1px solid var(--color-border)',
                background: 'var(--color-surface)',
                borderRadius: 6,
                padding: '4px 10px',
                fontSize: 12,
                color: 'var(--color-text-secondary)',
              }}
            >
              关闭
            </button>
          </div>

          <div
            ref={listRef}
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: 12,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              background: 'var(--color-bg)',
            }}
          >
            {messages.map((m) => (
              <div
                key={m.id}
                style={{
                  alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '88%',
                  padding: '8px 11px',
                  borderRadius: 10,
                  fontSize: 13,
                  lineHeight: 1.55,
                  background:
                    m.role === 'user' ? 'var(--color-primary)' : 'var(--color-surface)',
                  color: m.role === 'user' ? '#fff' : 'var(--color-text)',
                  border: m.role === 'user' ? 'none' : '1px solid var(--color-border)',
                }}
              >
                {m.text}
              </div>
            ))}
            {busy && (
              <div
                style={{
                  alignSelf: 'flex-start',
                  fontSize: 12,
                  color: 'var(--color-text-secondary)',
                }}
              >
                思考中…
              </div>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 6,
              padding: '8px 12px',
              borderTop: '1px solid var(--color-border)',
            }}
          >
            {QUICK_PROMPTS.map((item) => (
              <button
                key={item.label}
                type="button"
                disabled={busy}
                onClick={() => ask(item.label, item.path)}
                style={{
                  padding: '4px 8px',
                  fontSize: 12,
                  borderRadius: 999,
                  border: '1px solid var(--color-border)',
                  background: 'var(--color-surface)',
                  color: 'var(--color-text-secondary)',
                }}
              >
                {item.label}
              </button>
            ))}
          </div>

          <form
            onSubmit={onSubmit}
            style={{
              display: 'flex',
              gap: 8,
              padding: 12,
              borderTop: '1px solid var(--color-border)',
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="问问 Agent…"
              disabled={busy}
              style={{
                flex: 1,
                padding: '8px 10px',
                border: '1px solid var(--color-border)',
                borderRadius: 8,
                fontSize: 13,
                fontFamily: 'inherit',
              }}
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              style={{
                padding: '8px 14px',
                border: 'none',
                borderRadius: 8,
                background: 'var(--color-primary)',
                color: '#fff',
                fontSize: 13,
                fontWeight: 600,
                opacity: busy || !input.trim() ? 0.6 : 1,
              }}
            >
              发送
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        style={fabStyle}
        aria-label={open ? '收起 Agent 助手' : '打开 Agent 助手'}
        aria-expanded={open}
        title="拖动可移动位置，单击打开/关闭"
        onPointerDown={onFabPointerDown}
        onPointerMove={onFabPointerMove}
        onPointerUp={onFabPointerUp}
        onPointerCancel={onFabPointerUp}
      >
        {open ? '收起' : 'Agent'}
      </button>
    </>
  )
}
