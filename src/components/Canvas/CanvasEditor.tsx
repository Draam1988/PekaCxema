import { useRef, useEffect, useState, forwardRef, useImperativeHandle } from 'react'
import { Stage, Layer, Rect, Transformer, Line } from 'react-konva'
import type Konva from 'konva'
import type {
  AppState, ArrowElement, CanvasElement, ElementType,
  ShorelineElement, SymbolElement,
} from '@/types'
import {
  ARROW_COLOR_HEX, PAGE_FORMATS, SHORELINE_COLOR, STAGE_DEFAULTS,
} from '@/constants'
import { downloadPng, downloadPdf } from '@/utils/exportCanvas'
import { SymbolNode }    from './SymbolNode'
import { ArrowNode }     from './ArrowNode'
import { ShorelineNode } from './ShorelineNode'
import styles from './CanvasEditor.module.css'

// ─── Public handle (export API exposed to parent via ref) ─────────────────────

export interface CanvasEditorHandle {
  exportPng: () => void
  exportPdf: () => Promise<void>
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface Props {
  state: AppState
  onAddElement:        (el: CanvasElement) => void
  onUpdateElement:     (el: CanvasElement) => void
  onSelectElement:     (id: string | null) => void
  onSetStageTransform: (scale: number, x: number, y: number) => void
}

// ─── Drawing state ────────────────────────────────────────────────────────────

interface DrawState {
  points:    number[]
  cursorPos: { x: number; y: number } | null
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getCanvasPos(stage: Konva.Stage): { x: number; y: number } {
  const pos = stage.getPointerPosition()!
  return {
    x: (pos.x - stage.x()) / stage.scaleX(),
    y: (pos.y - stage.y()) / stage.scaleY(),
  }
}

// Minimum distance (canvas px) between sampled points in freehand drawing
const MIN_DRAW_DIST = 8

// ─── Component ────────────────────────────────────────────────────────────────

export const CanvasEditor = forwardRef<CanvasEditorHandle, Props>(function CanvasEditor({
  state,
  onAddElement,
  onUpdateElement,
  onSelectElement,
  onSetStageTransform,
}: Props, ref) {
  const containerRef    = useRef<HTMLDivElement>(null)
  const stageRef        = useRef<Konva.Stage>(null)
  const trRef           = useRef<Konva.Transformer>(null)
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 })
  const initialCentered = useRef(false)
  const [drawing, setDrawing] = useState<DrawState | null>(null)

  // Expose export methods to parent via ref
  useImperativeHandle(ref, () => ({
    exportPng: () => { if (stageRef.current) downloadPng(stageRef.current, state) },
    exportPdf: () => stageRef.current ? downloadPdf(stageRef.current, state) : Promise.resolve(),
  }), [state])

  // Refs that are always current — used inside window-level event callbacks
  const drawingRef          = useRef<DrawState | null>(null)
  const isArrowDragging     = useRef(false)
  const onAddElementRef     = useRef(onAddElement)
  const activeArrowColorRef = useRef(state.activeArrowColor)

  drawingRef.current          = drawing
  onAddElementRef.current     = onAddElement
  activeArrowColorRef.current = state.activeArrowColor

  // ── ResizeObserver ──────────────────────────────────────────────────────────

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const obs = new ResizeObserver(entries => {
      const r = entries[0].contentRect
      setContainerSize({ width: r.width, height: r.height })
    })
    obs.observe(container)
    return () => obs.disconnect()
  }, [])

  // ── Центрировать артборд при первом рендере ─────────────────────────────────

  useEffect(() => {
    if (initialCentered.current || !containerSize.width || !containerSize.height) return

    if (state.activeFormat !== 'free') {
      const fmt = PAGE_FORMATS.find(f => f.format === state.activeFormat)
      if (fmt) {
        const s = STAGE_DEFAULTS.scale
        const x = (containerSize.width  - fmt.width  * s) / 2
        const y = (containerSize.height - fmt.height * s) / 2
        onSetStageTransform(s, x, y)
      }
    }

    initialCentered.current = true
  }, [containerSize, state.activeFormat, onSetStageTransform])

  // ── Transformer: только для символов ────────────────────────────────────────

  useEffect(() => {
    const tr    = trRef.current
    const stage = stageRef.current
    if (!tr) return

    const selectedEl = state.elements.find(el => el.id === state.selectedId)
    if (state.selectedId && stage && selectedEl?.kind === 'symbol') {
      const node = stage.findOne(`#${state.selectedId}`)
      if (node) { tr.nodes([node]) } else { tr.nodes([]) }
    } else {
      tr.nodes([])
    }
    tr.getLayer()?.batchDraw()
  }, [state.selectedId, state.elements])

  // ── Глобальный mouseup + ESC ─────────────────────────────────────────────────
  // Обрабатываем финализацию стрелки даже если мышь была отпущена вне Stage

  useEffect(() => {
    const finaliseArrow = () => {
      if (!isArrowDragging.current) return
      isArrowDragging.current = false
      const cur = drawingRef.current
      setDrawing(null)
      if (cur && cur.points.length >= 4) {
        onAddElementRef.current({
          id:     crypto.randomUUID(),
          kind:   'arrow',
          x:      0,
          y:      0,
          points: cur.points,
          color:  activeArrowColorRef.current,
        } satisfies ArrowElement)
      }
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        isArrowDragging.current = false
        setDrawing(null)
      }
    }

    window.addEventListener('mouseup',  finaliseArrow)
    window.addEventListener('keydown',  onKey)
    return () => {
      window.removeEventListener('mouseup',  finaliseArrow)
      window.removeEventListener('keydown',  onKey)
    }
  }, [])

  // ── Смена инструмента сбрасывает рисунок ────────────────────────────────────

  useEffect(() => {
    isArrowDragging.current = false
    setDrawing(null)
  }, [state.activeTool])

  // ── Зум кнопками ────────────────────────────────────────────────────────────

  const handleZoom = (factor: number) => {
    const oldScale = state.stageScale
    const newScale = Math.max(
      STAGE_DEFAULTS.minScale,
      Math.min(STAGE_DEFAULTS.maxScale, oldScale * factor),
    )
    const cx = containerSize.width  / 2
    const cy = containerSize.height / 2
    const pointTo = {
      x: (cx - state.stageX) / oldScale,
      y: (cy - state.stageY) / oldScale,
    }
    onSetStageTransform(newScale, cx - pointTo.x * newScale, cy - pointTo.y * newScale)
  }

  // ── MouseDown ────────────────────────────────────────────────────────────────

  const handleMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (state.activeTool === 'arrow') {
      stageRef.current?.draggable(false)
      const stage = stageRef.current
      if (!stage) return
      const pos = getCanvasPos(stage)
      isArrowDragging.current = true
      setDrawing({ points: [pos.x, pos.y], cursorPos: null })
      return
    }
    if (state.activeTool === 'shoreline') {
      stageRef.current?.draggable(false)
      return
    }
    // select mode — pan only on background
    stageRef.current?.draggable(e.target === stageRef.current)
  }

  const handleDragEnd = (e: Konva.KonvaEventObject<DragEvent>) => {
    if (e.target === stageRef.current) {
      onSetStageTransform(state.stageScale, e.target.x(), e.target.y())
      stageRef.current?.draggable(false)
    }
  }

  // ── MouseMove: freehand sampling (arrow) / cursor preview (shoreline) ────────

  const handleStageMouseMove = () => {
    const stage = stageRef.current
    if (!stage) return
    const pos = getCanvasPos(stage)

    // Arrow freehand — sample point if moved far enough
    if (state.activeTool === 'arrow' && isArrowDragging.current) {
      setDrawing(prev => {
        if (!prev) return null
        const pts = prev.points
        const dx  = pos.x - pts[pts.length - 2]
        const dy  = pos.y - pts[pts.length - 1]
        if (dx * dx + dy * dy < MIN_DRAW_DIST * MIN_DRAW_DIST) return prev
        return { ...prev, points: [...pts, pos.x, pos.y] }
      })
      return
    }

    // Shoreline click-based — only update cursor for preview
    if (drawingRef.current) {
      setDrawing(prev => prev ? { ...prev, cursorPos: pos } : null)
    }
  }

  const handleStageMouseLeave = () => {
    setDrawing(prev => prev ? { ...prev, cursorPos: null } : null)
  }

  // ── Click: deselect (select) or add shoreline point ──────────────────────────

  const handleStageClick = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (state.activeTool === 'select') {
      if (e.target === stageRef.current) onSelectElement(null)
      return
    }
    if (state.activeTool === 'shoreline') {
      const stage = stageRef.current
      if (!stage) return
      const pos = getCanvasPos(stage)
      setDrawing(prev => ({
        points:    prev ? [...prev.points, pos.x, pos.y] : [pos.x, pos.y],
        cursorPos: prev?.cursorPos ?? null,
      }))
    }
    // arrow: handled via mousedown / mousemove / window mouseup
  }

  // ── DblClick: finalise shoreline ─────────────────────────────────────────────

  const handleStageDblClick = () => {
    if (state.activeTool !== 'shoreline') return
    const current = drawingRef.current
    if (!current) return

    const pts = current.points.slice(0, -2)   // remove duplicate last point
    if (pts.length < 4) { setDrawing(null); return }

    setDrawing(null)
    onAddElement({
      id:        crypto.randomUUID(),
      kind:      'shoreline',
      x:         0,
      y:         0,
      points:    pts,
      shoreType: state.activeShorelineType,
    } satisfies ShorelineElement)
  }

  // ── HTML5 drop из тулбара ───────────────────────────────────────────────────

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    const type = e.dataTransfer.getData('text/plain') as ElementType
    if (!type) return
    const stage = stageRef.current
    if (!stage) return
    const box = stage.container().getBoundingClientRect()
    const x   = (e.clientX - box.left  - stage.x()) / stage.scaleX()
    const y   = (e.clientY - box.top   - stage.y()) / stage.scaleY()
    onAddElement({
      id: crypto.randomUUID(), kind: 'symbol', type, x, y, rotation: 0, scale: 1,
    } satisfies SymbolElement)
  }

  // ── Derived ──────────────────────────────────────────────────────────────────

  const formatInfo = state.activeFormat !== 'free'
    ? PAGE_FORMATS.find(f => f.format === state.activeFormat)
    : null

  const previewColor = state.activeTool === 'arrow'
    ? ARROW_COLOR_HEX[state.activeArrowColor]
    : SHORELINE_COLOR[state.activeShorelineType]

  // Shoreline preview includes cursor position; arrow preview uses raw sampled pts
  const shorelinePreviewPts = drawing
    ? [...drawing.points, ...(drawing.cursorPos ? [drawing.cursorPos.x, drawing.cursorPos.y] : [])]
    : []

  const zoomPct = Math.round(state.stageScale * 100)

  // ── Render ──────────────────────────────────────────────────────────────────

  if (!containerSize.width || !containerSize.height) {
    return <div ref={containerRef} className={styles.wrapper} />
  }

  return (
    <div
      ref={containerRef}
      className={styles.wrapper}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <Stage
        ref={stageRef}
        width={containerSize.width}
        height={containerSize.height}
        scaleX={state.stageScale}
        scaleY={state.stageScale}
        x={state.stageX}
        y={state.stageY}
        onMouseDown={handleMouseDown}
        onDragEnd={handleDragEnd}
        onClick={handleStageClick}
        onTap={handleStageClick}
        onDblClick={handleStageDblClick}
        onMouseMove={handleStageMouseMove}
        onMouseLeave={handleStageMouseLeave}
        style={{ cursor: state.activeTool === 'select' ? 'default' : 'crosshair' }}
      >
        {/* ── Слой артборда ── */}
        <Layer listening={false}>
          <Rect
            x={-state.stageX / state.stageScale - 10000}
            y={-state.stageY / state.stageScale - 10000}
            width={20000 + containerSize.width  / state.stageScale}
            height={20000 + containerSize.height / state.stageScale}
            fill="#b8c6d4"
          />
          {formatInfo && (
            <Rect
              x={0} y={0}
              width={formatInfo.width}
              height={formatInfo.height}
              fill="#fdf8f0"
              shadowColor="rgba(0,0,0,0.18)"
              shadowBlur={20}
              shadowOffset={{ x: 2, y: 4 }}
            />
          )}
        </Layer>

        {/* ── Слой элементов ── */}
        <Layer>
          {state.elements.map(el => {
            if (el.kind === 'symbol') {
              return (
                <SymbolNode
                  key={el.id}
                  element={el}
                  activeTool={state.activeTool}
                  onSelect={() => onSelectElement(el.id)}
                  onUpdate={updated => onUpdateElement(updated)}
                />
              )
            }
            if (el.kind === 'arrow') {
              return (
                <ArrowNode
                  key={el.id}
                  element={el}
                  isSelected={state.selectedId === el.id}
                  activeTool={state.activeTool}
                  onSelect={() => onSelectElement(el.id)}
                />
              )
            }
            if (el.kind === 'shoreline') {
              return (
                <ShorelineNode
                  key={el.id}
                  element={el}
                  isSelected={state.selectedId === el.id}
                  activeTool={state.activeTool}
                  onSelect={() => onSelectElement(el.id)}
                />
              )
            }
            return null
          })}

          {/* ── Arrow freehand preview — solid coloured line as you draw ── */}
          {drawing && state.activeTool === 'arrow' && drawing.points.length >= 4 && (
            <Line
              points={drawing.points}
              stroke={previewColor}
              strokeWidth={3}
              lineCap="round"
              lineJoin="round"
              tension={0.3}
              listening={false}
              opacity={0.75}
            />
          )}

          {/* ── Shoreline click preview — dashed line to cursor ── */}
          {drawing && state.activeTool === 'shoreline' && shorelinePreviewPts.length >= 4 && (
            <Line
              points={shorelinePreviewPts}
              stroke={previewColor}
              strokeWidth={2.5}
              dash={[8, 5]}
              lineCap="round"
              lineJoin="round"
              listening={false}
              opacity={0.7}
            />
          )}

          {/* ── Transformer — только для символов ── */}
          <Transformer
            ref={trRef}
            keepRatio={true}
            rotateEnabled={true}
            enabledAnchors={['top-left', 'top-right', 'bottom-left', 'bottom-right']}
            boundBoxFunc={(oldBox, newBox) =>
              newBox.width < 16 || newBox.height < 16 ? oldBox : newBox
            }
            anchorSize={10}
            anchorCornerRadius={3}
            borderStroke="#3b82f6"
            borderStrokeWidth={1.5}
            anchorStroke="#3b82f6"
            anchorFill="white"
          />
        </Layer>
      </Stage>

      {/* ── Кнопки масштаба ── */}
      <div className={styles.zoomControls}>
        <button className={styles.zoomBtn} onClick={() => handleZoom(1 / 1.25)} title="Уменьшить">−</button>
        <span className={styles.zoomLabel}>{zoomPct}%</span>
        <button className={styles.zoomBtn} onClick={() => handleZoom(1.25)} title="Увеличить">+</button>
      </div>
    </div>
  )
})
