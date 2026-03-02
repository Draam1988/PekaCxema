import type Konva from 'konva'
import type { AppState } from '@/types'
import { PAGE_FORMATS } from '@/constants'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getFormatInfo(state: AppState) {
  if (state.activeFormat === 'free') return null
  return PAGE_FORMATS.find(f => f.format === state.activeFormat) ?? null
}

/**
 * Capture the artboard region as a PNG data URL.
 *
 * Konva 9.x _toKonvaCanvas calls drawScene() — a fresh vector redraw into a
 * temporary canvas — so quality is independent of the current viewport zoom.
 * pixelRatio: 2/scale → output is always 2×(artboardWidth × artboardHeight)
 * regardless of how far in/out the user has zoomed.
 */
function captureArtboard(
  stage: Konva.Stage,
  fmt: { width: number; height: number },
): string {
  const scale = stage.scaleX()
  return stage.toDataURL({
    x:          stage.x(),                    // artboard left edge in screen px
    y:          stage.y(),                    // artboard top  edge in screen px
    width:      Math.ceil(fmt.width  * scale),
    height:     Math.ceil(fmt.height * scale),
    pixelRatio: 2 / scale,                    // output: 2× artboard resolution
    mimeType:   'image/png',
  } as Parameters<typeof stage.toDataURL>[0])
}

// ─── PNG ──────────────────────────────────────────────────────────────────────

export function downloadPng(stage: Konva.Stage, state: AppState): void {
  const fmt = getFormatInfo(state)
  if (!fmt) {
    alert('Для экспорта PNG выберите формат страницы (не «Произвольный»).')
    return
  }

  const dataUrl = captureArtboard(stage, fmt)
  const a = document.createElement('a')
  a.href     = dataUrl
  a.download = 'река-схема.png'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}

// ─── PDF ──────────────────────────────────────────────────────────────────────

/** Converts screen pixels (96 DPI) to millimetres. */
const pxToMm = (px: number) => Math.round(px * 25.4 / 96 * 100) / 100

function jsPdfFormat(state: AppState, fmt: { width: number; height: number }) {
  switch (state.activeFormat) {
    case 'a4-landscape':
    case 'a4-portrait':
      return 'a4'
    case 'a5-landscape':
      return 'a5'
    case 'square':
      return [pxToMm(fmt.width), pxToMm(fmt.height)] as [number, number]
    default:
      return 'a4'
  }
}

export async function downloadPdf(stage: Konva.Stage, state: AppState): Promise<void> {
  const fmt = getFormatInfo(state)
  if (!fmt) {
    alert('Для экспорта PDF выберите формат страницы (не «Произвольный»).')
    return
  }

  const dataUrl    = captureArtboard(stage, fmt)
  const isLandscape = fmt.width > fmt.height

  // Dynamic import — jsPDF loads only when the user actually requests PDF
  const { jsPDF } = await import('jspdf')

  const doc = new jsPDF({
    orientation: isLandscape ? 'landscape' : 'portrait',
    unit:        'mm',
    format:      jsPdfFormat(state, fmt),
  })

  const pageW = doc.internal.pageSize.getWidth()
  const pageH = doc.internal.pageSize.getHeight()
  doc.addImage(dataUrl, 'PNG', 0, 0, pageW, pageH)
  doc.save('река-схема.pdf')
}
