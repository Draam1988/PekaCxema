import { Shape } from 'react-konva'
import type Konva from 'konva'
import type { ShorelineElement, ToolMode } from '@/types'
import { SHORELINE_COLOR, SHORELINE_DEFAULTS } from '@/constants'

interface Props {
  element: ShorelineElement
  isSelected: boolean
  activeTool: ToolMode
  onSelect: () => void
}

export function ShorelineNode({ element, isSelected, activeTool, onSelect }: Props) {
  const color = SHORELINE_COLOR[element.shoreType]
  const pts   = element.points

  const handleSelect = (e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
    if (activeTool !== 'select') return
    e.cancelBubble = true
    onSelect()
  }

  return (
    <Shape
      id={element.id}
      x={element.x}
      y={element.y}
      stroke={color}
      strokeWidth={SHORELINE_DEFAULTS.strokeWidth}
      lineCap="round"
      lineJoin="round"
      shadowColor="#3b82f6"
      shadowBlur={isSelected ? 8 : 0}
      shadowEnabled={isSelected}
      listening={activeTool === 'select'}
      onClick={handleSelect}
      onTap={handleSelect}
      sceneFunc={(ctx, shape) => {
        if (pts.length < 4) return

        // ── Base polyline ──────────────────────────────────────────────────────
        ctx.beginPath()
        ctx.moveTo(pts[0], pts[1])
        for (let i = 2; i < pts.length; i += 2) {
          ctx.lineTo(pts[i], pts[i + 1])
        }

        if (element.shoreType === 'cliff') {
          // Perpendicular notches drawn to the left side of direction of travel
          const { notchSpacing, notchLength } = SHORELINE_DEFAULTS
          for (let i = 0; i < pts.length - 2; i += 2) {
            const x1 = pts[i],     y1 = pts[i + 1]
            const x2 = pts[i + 2], y2 = pts[i + 3]
            const dx = x2 - x1,    dy = y2 - y1
            const len = Math.sqrt(dx * dx + dy * dy)
            if (len < 1) continue
            const ux = dx / len,   uy = dy / len
            // Left normal (90° counter-clockwise from travel direction)
            const nx = -uy, ny = ux
            let d = notchSpacing * 0.5
            while (d < len) {
              const t  = d / len
              const px = x1 + t * dx
              const py = y1 + t * dy
              ctx.moveTo(px, py)
              ctx.lineTo(px + nx * notchLength, py + ny * notchLength)
              d += notchSpacing
            }
          }
        } else if (element.shoreType === 'forest') {
          // Semicircular bumps drawn to the left side of direction of travel
          const { bumpSpacing, bumpRadius } = SHORELINE_DEFAULTS
          for (let i = 0; i < pts.length - 2; i += 2) {
            const x1 = pts[i],     y1 = pts[i + 1]
            const x2 = pts[i + 2], y2 = pts[i + 3]
            const dx = x2 - x1,    dy = y2 - y1
            const len = Math.sqrt(dx * dx + dy * dy)
            if (len < 1) continue
            const theta = Math.atan2(dy, dx)
            let d = bumpSpacing * 0.5
            while (d < len) {
              const t  = d / len
              const cx = x1 + t * dx
              const cy = y1 + t * dy
              // Move to the start point of the arc to avoid connecting lines
              ctx.moveTo(
                cx + Math.cos(theta + Math.PI) * bumpRadius,
                cy + Math.sin(theta + Math.PI) * bumpRadius,
              )
              // Counterclockwise arc from (theta+PI) to theta → bump goes LEFT of travel
              ctx.arc(cx, cy, bumpRadius, theta + Math.PI, theta, true)
              d += bumpSpacing
            }
          }
        }

        ctx.strokeShape(shape)
      }}
    />
  )
}
