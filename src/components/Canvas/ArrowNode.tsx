import { Arrow } from 'react-konva'
import type Konva from 'konva'
import type { ArrowElement, ToolMode } from '@/types'
import { ARROW_COLOR_HEX, ARROW_DEFAULTS } from '@/constants'

interface Props {
  element: ArrowElement
  isSelected: boolean
  activeTool: ToolMode
  onSelect: () => void
}

export function ArrowNode({ element, isSelected, activeTool, onSelect }: Props) {
  const color = ARROW_COLOR_HEX[element.color]

  const handleSelect = (e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
    if (activeTool !== 'select') return
    e.cancelBubble = true
    onSelect()
  }

  return (
    <Arrow
      id={element.id}
      points={element.points}
      stroke={color}
      fill={color}
      strokeWidth={ARROW_DEFAULTS.strokeWidth}
      pointerLength={ARROW_DEFAULTS.pointerLength}
      pointerWidth={ARROW_DEFAULTS.pointerWidth}
      hitStrokeWidth={ARROW_DEFAULTS.hitStrokeWidth}
      lineCap="round"
      lineJoin="round"
      tension={0.3}
      listening={activeTool === 'select'}
      shadowColor="#3b82f6"
      shadowBlur={isSelected ? 8 : 0}
      shadowEnabled={isSelected}
      onClick={handleSelect}
      onTap={handleSelect}
    />
  )
}
