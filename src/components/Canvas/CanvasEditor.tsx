import { useRef, useEffect, useState } from 'react'
import { Stage, Layer, Rect, Transformer } from 'react-konva'
import type Konva from 'konva'
import type { AppState, CanvasElement, ElementType, SymbolElement } from '@/types'
import { PAGE_FORMATS, STAGE_DEFAULTS } from '@/constants'
import { SymbolNode } from './SymbolNode'
import styles from './CanvasEditor.module.css'

// ─── Props ────────────────────────────────────────────────────────────────────

interface Props {
  state: AppState
  onAddElement:       (el: CanvasElement) => void
  onUpdateElement:    (el: CanvasElement) => void
  onSelectElement:    (id: string | null) => void
  onSetStageTransform:(scale: number, x: number, y: number) => void
}

// ─── Component ────────────────────────────────────────────────────────────────

export function CanvasEditor({
  state,
  onAddElement,
  onUpdateElement,
  onSelectElement,
  onSetStageTransform,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const stageRef     = useRef<Konva.Stage>(null)
  const trRef        = useRef<Konva.Transformer>(null)
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 })
  const initialCentered = useRef(false)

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

  // ── Transformer: прикрепляем к выделенному узлу ─────────────────────────────

  useEffect(() => {
    const tr    = trRef.current
    const stage = stageRef.current
    if (!tr) return

    if (state.selectedId && stage) {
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
  }, [state.selectedId])

  // ── Зум кнопками (колесо отключено) ────────────────────────────────────────

  const handleZoom = (factor: number) => {
    const oldScale = state.stageScale
    const newScale = Math.max(
      STAGE_DEFAULTS.minScale,
      Math.min(STAGE_DEFAULTS.maxScale, oldScale * factor),
    )
    // Зум относительно центра видимой области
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

  // ── Панорама только по пустому фону ─────────────────────────────────────────

  const handleMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    stageRef.current?.draggable(e.target === stageRef.current)
  }

  const handleDragEnd = (e: Konva.KonvaEventObject<DragEvent>) => {
    if (e.target === stageRef.current) {
      onSetStageTransform(state.stageScale, e.target.x(), e.target.y())
      stageRef.current?.draggable(false)
    }
  }

  // ── Снять выделение по клику на пустой фон ──────────────────────────────────

  const handleStageClick = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (e.target === stageRef.current) {
      onSelectElement(null)
    }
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
            return null  // стрелки и берег — этапы 5 и 6
          })}

          {/* Transformer — управляет масштабом и поворотом выделенного символа */}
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
