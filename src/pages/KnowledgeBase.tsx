import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { LoadingButton } from '../components/LoadingButton'
import { StatusBadge } from '../components/StatusBadge'
import { ASSETS, FACTS, PRODUCT } from '../mock/product'
import { useDemo } from '../store/DemoContext'
import type { Asset } from '../types'

const TYPE_LABELS: Record<Asset['type'], string> = {
  doc: '文档',
  ppt: '演示文稿',
  text: '文字描述',
}

const FAKE_UPLOAD_ASSET: Asset = {
  id: 'asset-case-study',
  name: '客户成功案例集',
  type: 'doc',
  sizeLabel: '1.8 MB',
}

const PLACEHOLDER =
  '补充产品卖点、活动口径、禁用词或目标人群等文字说明，将与上传素材一并写入知识库…'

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

const textareaStyle: CSSProperties = {
  width: '100%',
  minHeight: 110,
  padding: '12px 14px',
  border: '1px solid var(--color-border)',
  borderRadius: 12,
  fontSize: 14,
  lineHeight: 1.6,
  fontFamily: 'inherit',
  resize: 'vertical',
  background: 'var(--color-surface)',
  color: 'var(--color-text)',
  outline: 'none',
}

function previewName(text: string): string {
  const oneLine = text.replace(/\s+/g, ' ').trim()
  if (oneLine.length <= 28) return oneLine || '文字描述'
  return `${oneLine.slice(0, 28)}…`
}

function sizeLabelForText(text: string): string {
  const n = text.trim().length
  if (n < 1000) return `${n} 字`
  return `${(n / 1000).toFixed(1)}k 字`
}

export default function KnowledgeBase() {
  const { state, dispatch } = useDemo()
  const [localAssets, setLocalAssets] = useState<Asset[]>(ASSETS)
  const [description, setDescription] = useState('')
  const [uploadDone, setUploadDone] = useState(false)
  const timerRef = useRef<number | null>(null)
  const uploadingRef = useRef(false)
  const prevProgressRef = useRef(state.uploadProgress)
  const pendingTextRef = useRef('')

  const isUploading = !state.knowledgeReady

  const cancelUploadTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
    uploadingRef.current = false
  }, [])

  const handleUpload = useCallback(() => {
    if (isUploading) return

    pendingTextRef.current = description.trim()
    dispatch({ type: 'START_UPLOAD' })
    setUploadDone(false)
    uploadingRef.current = true

    const startTime = Date.now()
    const duration = 1200

    const tick = () => {
      if (!uploadingRef.current) return

      const elapsed = Date.now() - startTime
      const progress = Math.min(100, Math.round((elapsed / duration) * 100))
      dispatch({ type: 'SET_UPLOAD_PROGRESS', progress })

      if (progress < 100) {
        timerRef.current = window.setTimeout(tick, 50)
      } else {
        timerRef.current = null
        uploadingRef.current = false
        dispatch({ type: 'FINISH_UPLOAD' })

        const text = pendingTextRef.current
        setLocalAssets((prev) => {
          let next = prev.some((a) => a.id === FAKE_UPLOAD_ASSET.id)
            ? prev
            : [...prev, FAKE_UPLOAD_ASSET]

          if (text) {
            const textAsset: Asset = {
              id: 'asset-text-desc',
              name: previewName(text),
              type: 'text',
              sizeLabel: sizeLabelForText(text),
            }
            next = next.some((a) => a.id === textAsset.id)
              ? next.map((a) => (a.id === textAsset.id ? textAsset : a))
              : [...next, textAsset]
          }
          return next
        })

        if (text) setDescription('')
        pendingTextRef.current = ''
        setUploadDone(true)
      }
    }

    timerRef.current = window.setTimeout(tick, 50)
  }, [description, dispatch, isUploading])

  useEffect(() => () => cancelUploadTimer(), [cancelUploadTimer])

  useEffect(() => {
    const resetDuringUpload =
      uploadingRef.current && state.uploadProgress === 0 && state.knowledgeReady
    const resetAfterComplete =
      prevProgressRef.current === 100 && state.uploadProgress === 0 && state.knowledgeReady

    if (resetDuringUpload || resetAfterComplete) {
      cancelUploadTimer()
      setLocalAssets(ASSETS)
      setDescription('')
      setUploadDone(false)
      pendingTextRef.current = ''
    }
    prevProgressRef.current = state.uploadProgress
  }, [state.uploadProgress, state.knowledgeReady, cancelUploadTimer])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1
            style={{
              margin: 0,
              fontSize: 26,
              fontWeight: 700,
              color: 'var(--color-text)',
              letterSpacing: '-0.02em',
            }}
          >
            素材/知识库
          </h1>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--color-text-secondary)' }}>
            {PRODUCT.tagline}
          </p>
        </div>
        <StatusBadge variant={state.knowledgeReady ? 'success' : 'warning'}>
          {state.knowledgeReady ? '知识库就绪' : '解析中…'}
        </StatusBadge>
      </div>

      <section style={sectionStyle}>
        <div style={sectionHeaderStyle}>
          <span style={{ fontSize: 15, fontWeight: 600 }}>补充素材</span>
          <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
            支持文字描述 + 模拟上传文件
          </span>
        </div>

        <div
          style={{
            padding: '20px 24px 24px',
            background: 'var(--color-primary-soft)',
            borderBottom: '1px solid var(--color-border)',
          }}
        >
          <label
            htmlFor="kb-description"
            style={{
              display: 'block',
              marginBottom: 8,
              fontSize: 13,
              fontWeight: 600,
              color: 'var(--color-text)',
            }}
          >
            文字描述
          </label>
          <textarea
            id="kb-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={PLACEHOLDER}
            disabled={isUploading}
            style={{
              ...textareaStyle,
              opacity: isUploading ? 0.7 : 1,
              boxShadow: 'var(--shadow-sm)',
            }}
          />
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              marginTop: 14,
              flexWrap: 'wrap',
            }}
          >
            <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
              {description.trim()
                ? `已输入 ${description.trim().length} 字，将随素材一并解析`
                : '可只填文字、只上传文件，或两者一起提交'}
            </span>
            <LoadingButton loading={isUploading} onClick={handleUpload}>
              上传素材
            </LoadingButton>
          </div>
        </div>

        {isUploading && (
          <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--color-border)' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: 6,
                fontSize: 13,
                color: 'var(--color-text-secondary)',
              }}
            >
              <span>上传并解析中</span>
              <span>{state.uploadProgress}%</span>
            </div>
            <div
              style={{
                height: 6,
                borderRadius: 3,
                background: 'var(--color-bg)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${state.uploadProgress}%`,
                  background: 'var(--gradient-accent)',
                  borderRadius: 3,
                  transition: 'width 0.05s linear',
                }}
              />
            </div>
          </div>
        )}

        {uploadDone && state.knowledgeReady && (
          <div
            style={{
              padding: '10px 16px',
              fontSize: 13,
              color: 'var(--color-success)',
              background: 'var(--color-success-soft)',
              borderBottom: '1px solid var(--color-border)',
            }}
          >
            已解析并写入知识库
          </div>
        )}
      </section>

      <div
        className="kb-assets-facts-row"
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.15fr)',
          gap: 20,
          alignItems: 'start',
        }}
      >
        <section style={{ ...sectionStyle, minWidth: 0 }}>
          <div style={sectionHeaderStyle}>
            <span style={{ fontSize: 15, fontWeight: 600 }}>素材列表</span>
            <span style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
              共 {localAssets.length} 项
            </span>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>名称</th>
                  <th style={{ ...thStyle, width: 88 }}>类型</th>
                  <th style={{ ...thStyle, width: 88 }}>大小</th>
                </tr>
              </thead>
              <tbody>
                {localAssets.map((asset) => (
                  <tr key={asset.id}>
                    <td style={tdStyle}>{asset.name}</td>
                    <td style={tdStyle}>{TYPE_LABELS[asset.type]}</td>
                    <td style={{ ...tdStyle, color: 'var(--color-text-secondary)' }}>
                      {asset.sizeLabel}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section style={{ ...sectionStyle, minWidth: 0 }}>
          <div style={{ ...sectionHeaderStyle, borderBottom: '1px solid var(--color-border)' }}>
            <span style={{ fontSize: 15, fontWeight: 600 }}>产品事实表</span>
            <span style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
              共 {FACTS.length} 条
            </span>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={{ ...thStyle, width: 120 }}>字段</th>
                  <th style={thStyle}>值</th>
                </tr>
              </thead>
              <tbody>
                {FACTS.map((fact) => (
                  <tr key={fact.field}>
                    <td style={{ ...tdStyle, fontWeight: 500 }}>{fact.field}</td>
                    <td style={tdStyle}>{fact.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  )
}
