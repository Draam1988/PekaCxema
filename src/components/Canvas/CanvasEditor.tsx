import { useRef, useEffect, useState } from 'react'
import { Stage, Layer, Rect, Transformer, Line } from 'react-konva'
import type Konva from 'konva'
import type {
  AppState, ArrowElement, CanvasElement, ElementType,
  ShorelineElement, SymbolElement,
} from '@/types'
import {
  ARROW_COLOR_HEX, PAGE_FORMATS, SHORELINE_COLOR, STAGE_DEFAULTS,
} from '@/constants'
import { SymbolNode }    from './SymbolNode'
import { ArrowNode }     from './ArrowNode'
import { ShorelineNode } from './ShorelineNode'
import styles from './CanvasEditor.module.css'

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

// ─── Helper ───────────────────────────────────────────────────────────────────

function getCanvasPos(stage: Konva.Stage): { x: number; y: number } {
  const pos = stage.getPointerPosition()!
  return {
    x: (pos.x - stage.x()) / stage.scaleX(),
    y: (pos.y - stage.y()) / stage.scaleY(),
  }
}

// ─── Component ────────────────────────────────────────────────────────────────

export function CanvasEditor({
  state,
  onAddElement,
  onUpdateElement,
  onSelectElement,
  onSetStageTransform,
}: Props) {
  const containerRef    = useRef<HTMLDivElement>(null)
  const stageRef        = useRef<Konva.Stage>(null)
  const trRef           = useRef<Konva.Transformer>(null)
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 })
  const initialCentered = useRef(false)
  const [drawing, setDrawing] = useState<DrawState | null>(null)

  // Ref for the latest drawing value — needed in dblclick handler to avoid stale closure
  const drawingRef = useRef<DrawState | null>(null)
  drawingRef.current = drawing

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

  // ── Transformer: прикрепляем только к символу ──────────────────────────────

  useEffect(() => {
    const tr    = trRef.current
    const stage = stageRef.current
    if (!tr) return

    const selectedEl = state.elements.find(el => el.id === state.selectedId)
    if (state.selectedId && stage && selectedEl?.kind === 'symbol') {
      const node = stage.findOne(`#${state.selectedId}`)
      if (node) {
        tr.nodes([node])
      } else {
        tr.nodes([])
      }
    } else {
      tr.nodes([])
    }
    tr.getLayer()?.batchDraw()
  }, [state.selectedId, state.elements])

  // ── ESC отменяет текущий рисунок ─────────────────────────────────────────────

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawing(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // ── Смена инструмента сбрасывает рисунок ────────────────────────────────────

  useEffect(() => {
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
    onSetStageTransform(
      newScale,
      cx - pointTo.x * newScale,
      cy - pointTo.y * newScale,
    )
  }

  // ── Панорама только в режиме select ─────────────────────────────────────────

  const handleMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (state.activeTool !== 'select') {
      stageRef.current?.draggable(false)
      return
    }
    stageRef.current?.draggable(e.target === stageRef.current)
  }

  const handleDragEnd = (e: Konva.KonvaEventObject<DragEvent>) => {
    if (e.target === stageRef.current) {
      onSetStageTransform(state.stageScale, e.target.x(), e.target.y())
      stageRef.current?.draggable(false)
    }
  }

  // ── Клик: выделение или добавление точки ────────────────────────────────────

  const handleStageClick = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (state.activeTool === 'select') {
      if (e.target === stageRef.current) onSelectElement(null)
      return
    }
    const stage = stageRef.current
    if (!stage) return
    const pos = getCanvasPos(stage)
    setDrawing(prev => ({
      points:    prev ? [...prev.points, pos.x, pos.y] : [pos.x, pos.y],
      cursorPos: prev?.cursorPos ?? null,
    }))
  }

  // ── Двойной клик: завершить линию ───────────────────────────────────────────

  const handleStageDblClick = () => {
    const current = drawingRef.current
    if (!current) return

    // dblclick fires after two click events; last click added a duplicate point — remove it
    const pts = current.points.slice(0, -2)
    if (pts.length < 4) {
      setDrawing(null)
      return
    }

    const newEl: CanvasElement =
      state.activeTool === 'arrow'
        ? ({
            id:     crypto.randomUUID(),
            kind:   'arrow',
            x:      0,
            y:      0,
            points: pts,
            color:  state.activeArrowColor,
          } satisfies ArrowElement)
        : ({
            id:        crypto.randomUUID(),
            kind:      'shoreline',
            x:         0,
            y:         0,
            points:    pts,
            shoreType: state.activeShorelineType,
          } satisfies ShorelineElement)

    setDrawing(null)
    onAddElement(newEl)
  }

  // ── Движение мыши: preview ──────────────────────────────────────────────────

  const handleStageMouseMove = () => {
    if (!drawingRef.current) return
    const stage = stageRef.current
    if (!stage) return
    const pos = getCanvasPos(stage)
    setDrawing(prev => prev ? { ...prev, cursorPos: pos } : null)
  }

  const handleStageMouseLeave = () => {
    setDrawing(prev => prev ? { ...prev, cursorPos: null } : null)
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

    const newEl: SymbolElement = {
      id:       crypto.randomUUID(),
      kind:     'symbol',
      type,
      x,
      y,
      rotation: 0,
      scale:    1,
    }
    onAddElement(newEl)
  }

  // ── Артборд ─────────────────────────────────────────────────────────────────

  const formatInfo = state.activeFormat !== 'free'
    ? PAGE_FORMATS.find(f => f.format === state.activeFormat)
    : null

  // ── Preview ──────────────────────────────────────────────────────────────────

  const previewColor = state.activeTool === 'arrow'
    ? ARROW_COLOR_HEX[state.activeArrowColor]
    : SHORELINE_COLOR[state.activeShorelineType]

  const previewPoints = drawing
    ? [
        ...drawing.points,
        ...(drawing.cursorPos ? [drawing.cursorPos.x, drawing.cursorPos.y] : []),
      ]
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
              x={0}
              y={0}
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

          {/* ── Dashed preview while drawing ── */}
          {drawing && previewPoints.length >= 4 && (
            <Line
              points={previewPoints}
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
            enabledAnchors={[
              'top-left', 'top-right', 'bottom-left', 'bottom-right',
            ]}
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
        <button
          className={styles.zoomBtn}
          onClick={() => handleZoom(1 / 1.25)}
          title="Уменьшить"
        >−</button>
        <span className={styles.zoomLabel}>{zoomPct}%</span>
        <button
          className={styles.zoomBtn}
          onClick={() => handleZoom(1.25)}
          title="Увеличить"
        >+</button>
      </div>
    </div>
  )
}
