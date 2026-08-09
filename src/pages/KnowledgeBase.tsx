import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { LoadingButton } from '../components/LoadingButton'
import { StatusBadge } from '../components/StatusBadge'
import { ASSETS, FACTS, PRODUCT } from '../mock/product'
import { useDemo } from '../store/DemoContext'
import type { Asset } from '../types'

const TYPE_LABELS: Record<Asset['type'], string> = {
  doc: '文档',
  ppt: '演示文稿',
}

const FAKE_UPLOAD_ASSET: Asset = {
  id: 'asset-case-study',
  name: '客户成功案例集',
  type: 'doc',
  sizeLabel: '1.8 MB',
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

export default function KnowledgeBase() {
  const { state, dispatch } = useDemo()
  const [localAssets, setLocalAssets] = useState<Asset[]>(ASSETS)
  const [uploadDone, setUploadDone] = useState(false)
  const timerRef = useRef<number | null>(null)
  const uploadingRef = useRef(false)
  const prevProgressRef = useRef(state.uploadProgress)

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
        setLocalAssets((prev) =>
          prev.some((a) => a.id === FAKE_UPLOAD_ASSET.id) ? prev : [...prev, FAKE_UPLOAD_ASSET],
        )
        setUploadDone(true)
      }
    }

    timerRef.current = window.setTimeout(tick, 50)
  }, [dispatch, isUploading])

  useEffect(() => () => cancelUploadTimer(), [cancelUploadTimer])

  useEffect(() => {
    const resetDuringUpload =
      uploadingRef.current && state.uploadProgress === 0 && state.knowledgeReady
    const resetAfterComplete =
      prevProgressRef.current === 100 && state.uploadProgress === 0 && state.knowledgeReady

    if (resetDuringUpload || resetAfterComplete) {
      cancelUploadTimer()
      setLocalAssets(ASSETS)
      setUploadDone(false)
    }
    prevProgressRef.current = state.uploadProgress
  }, [state.uploadProgress, state.knowledgeReady, cancelUploadTimer])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>素材/知识库</h1>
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
          <span style={{ fontSize: 15, fontWeight: 600 }}>素材列表</span>
          <LoadingButton loading={isUploading} onClick={handleUpload}>
            模拟上传
          </LoadingButton>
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
                  background: 'var(--color-primary)',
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
              background: 'var(--color-primary-soft)',
              borderBottom: '1px solid var(--color-border)',
            }}
          >
            已解析并写入知识库
          </div>
        )}

        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={thStyle}>名称</th>
              <th style={{ ...thStyle, width: 100 }}>类型</th>
              <th style={{ ...thStyle, width: 100 }}>大小</th>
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
      </section>

      <section style={sectionStyle}>
        <div style={{ ...sectionHeaderStyle, borderBottom: '1px solid var(--color-border)' }}>
          <span style={{ fontSize: 15, fontWeight: 600 }}>产品事实表</span>
          <span style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
            共 {FACTS.length} 条
          </span>
        </div>
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={{ ...thStyle, width: 140 }}>字段</th>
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
      </section>
    </div>
  )
}
