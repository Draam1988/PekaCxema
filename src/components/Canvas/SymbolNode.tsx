import { Group, Image, Rect } from 'react-konva'
import type Konva from 'konva'
import type { SymbolElement, ToolMode } from '@/types'
import { ELEMENT_DEFAULTS } from '@/constants'
import { useSvgImage } from '@/hooks/useSvgImage'

interface Props {
  element: SymbolElement
  isSelected: boolean
  activeTool: ToolMode
  onSelect: () => void
  onUpdate: (el: SymbolElement) => void
}

export function SymbolNode({ element, isSelected, activeTool, onSelect, onUpdate }: Props) {
  const size = ELEMENT_DEFAULTS.symbolSize
  const half = size / 2
  const image = useSvgImage(element.type, size)

  const handleDragEnd = (e: Konva.KonvaEventObject<DragEvent>) => {
    onUpdate({ ...element, x: e.target.x(), y: e.target.y() })
  }

  const handleClick = (e: Konva.KonvaEventObject<MouseEvent>) => {
    e.cancelBubble = true
    onSelect()
  }

  const handleTap = (e: Konva.KonvaEventObject<TouchEvent>) => {
    e.cancelBubble = true
    onSelect()
  }

  return (
    <Group
      id={element.id}
      x={element.x}
      y={element.y}
      rotation={element.rotation}
      scaleX={element.scale}
      scaleY={element.scale}
      draggable={activeTool === 'select'}
      onClick={handleClick}
      onTap={handleTap}
      onDragEnd={handleDragEnd}
    >
      {/* Пунктирная рамка выделения */}
      {isSelected && (
        <Rect
          x={-half - 4}
          y={-half - 4}
          width={size + 8}
          height={size + 8}
          stroke="#3b82f6"
          strokeWidth={2}
          dash={[5, 3]}
          cornerRadius={4}
          listening={false}
        />
      )}

      {/* Заглушка видна сразу; пропадает когда image загрузится */}
      {!image && (
        <Rect
          x={-half}
          y={-half}
          width={size}
          height={size}
          fill="rgba(44,36,22,0.12)"
          cornerRadius={6}
          listening={false}
        />
      )}

      {/* SVG-иконка */}
      {image && (
        <Image
          image={image}
          x={-half}
          y={-half}
          width={size}
          height={size}
          listening={false}
        />
      )}

      {/* Всегда-видимая зона клика/перетаскивания */}
      <Rect
        x={-half}
        y={-half}
        width={size}
        height={size}
        opacity={0}
      />
    </Group>
  )
}
