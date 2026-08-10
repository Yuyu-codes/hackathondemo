import { useEffect, type ReactNode } from 'react'

/** Design baseline for the demo workbench layout */
const DESIGN_WIDTH = 1440
const DESIGN_HEIGHT = 900
const MIN_ZOOM = 0.72
const MAX_ZOOM = 1

function supportsZoom(): boolean {
  try {
    return CSS.supports('zoom', '0.5')
  } catch {
    return false
  }
}

function clearFitStyles() {
  const root = document.documentElement
  const body = document.body
  root.style.zoom = ''
  root.style.removeProperty('--app-zoom')
  body.style.transform = ''
  body.style.transformOrigin = ''
  body.style.width = ''
  body.style.height = ''
  body.style.minHeight = ''
}

/**
 * Scale the whole app to fit smaller displays.
 * Prefers CSS `zoom` (Chromium/Edge); falls back to transform scale.
 */
export function useViewportFit() {
  useEffect(() => {
    const useZoom = supportsZoom()

    const apply = () => {
      const wScale = window.innerWidth / DESIGN_WIDTH
      const hScale = window.innerHeight / DESIGN_HEIGHT
      const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.min(wScale, hScale)))

      document.documentElement.style.setProperty('--app-zoom', String(zoom))

      if (useZoom) {
        document.documentElement.style.zoom = String(zoom)
        document.body.style.transform = ''
        document.body.style.transformOrigin = ''
        document.body.style.width = ''
        document.body.style.height = ''
        document.body.style.minHeight = ''
        return
      }

      // Firefox fallback
      document.documentElement.style.zoom = ''
      document.body.style.transformOrigin = 'top left'
      document.body.style.transform = `scale(${zoom})`
      document.body.style.width = `${100 / zoom}%`
      document.body.style.minHeight = `${100 / zoom}vh`
    }

    apply()
    window.addEventListener('resize', apply)
    return () => {
      window.removeEventListener('resize', apply)
      clearFitStyles()
    }
  }, [])
}

export function ViewportFit({ children }: { children: ReactNode }) {
  useViewportFit()
  return children
}
