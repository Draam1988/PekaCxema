import { useRef, useEffect, useState } from 'react'
import { Stage, Layer, Rect } from 'react-konva'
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

  // ── Зум колёсиком к курсору ─────────────────────────────────────────────────

  const handleWheel = (e: Konva.KonvaEventObject<WheelEvent>) => {
    e.evt.preventDefault()
    const stage = stageRef.current
    if (!stage) return

    const pointer = stage.getPointerPosition()
    if (!pointer) return

    const direction = e.evt.deltaY < 0 ? 1 : -1
    const oldScale  = state.stageScale
    const newScale  = Math.max(
      STAGE_DEFAULTS.minScale,
      Math.min(STAGE_DEFAULTS.maxScale, oldScale * (1 + direction * 0.12)),
    )

    const mousePointTo = {
      x: (pointer.x - stage.x()) / oldScale,
      y: (pointer.y - stage.y()) / oldScale,
    }

    onSetStageTransform(
      newScale,
      pointer.x - mousePointTo.x * newScale,
      pointer.y - mousePointTo.y * newScale,
    )
  }

  // ── Панорама только по пустому фону ────────────────────────────────────────
  // Включаем draggable на Stage только когда mousedown на самом Stage (не на символе)

  const handleMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    stageRef.current?.draggable(e.target === stageRef.current)
  }

  const handleDragEnd = (e: Konva.KonvaEventObject<DragEvent>) => {
    // Срабатывает и для Stage и для дочерних элементов.
    // Нас интересует только перемещение Stage.
    if (e.target === stageRef.current) {
      onSetStageTransform(state.stageScale, e.target.x(), e.target.y())
      stageRef.current?.draggable(false)  // сброс до следующего mousedown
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
    const type = e.dataTransfer.getData('elementType') as ElementType
    if (!type) return

    const stage = stageRef.current
    if (!stage) return

    // Пересчитываем экранные координаты → координаты канваса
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
        onWheel={handleWheel}
        onClick={handleStageClick}
        onTap={handleStageClick}
        style={{ cursor: state.activeTool === 'select' ? 'default' : 'crosshair' }}
      >
        {/* ── Слой артборда ── */}
        <Layer listening={false}>
          {/* Фон вне листа (под артбордом) */}
          <Rect
            x={-state.stageX / state.stageScale - 10000}
            y={-state.stageY / state.stageScale - 10000}
            width={20000 + containerSize.width  / state.stageScale}
            height={20000 + containerSize.height / state.stageScale}
            fill="#b8c6d4"
          />
          {/* Белый лист */}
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
                  isSelected={el.id === state.selectedId}
                  activeTool={state.activeTool}
                  onSelect={() => onSelectElement(el.id)}
                  onUpdate={updated => onUpdateElement(updated)}
                />
              )
            }
            return null  // стрелки и берег — этапы 5 и 6
          })}
        </Layer>
      </Stage>
    </div>
  )
}
