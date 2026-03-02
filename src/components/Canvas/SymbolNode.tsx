import { Group, Image, Rect } from 'react-konva'
import type Konva from 'konva'
import type { SymbolElement, ToolMode } from '@/types'
import { ELEMENT_DEFAULTS } from '@/constants'
import { useSvgImage } from '@/hooks/useSvgImage'

interface Props {
  element: SymbolElement
  activeTool: ToolMode
  onSelect: () => void
  onUpdate: (el: SymbolElement) => void
}

export function SymbolNode({ element, activeTool, onSelect, onUpdate }: Props) {
  const size = ELEMENT_DEFAULTS.symbolSize
  const half = size / 2
  const image = useSvgImage(element.type, size)

  const handleClick = (e: Konva.KonvaEventObject<MouseEvent>) => {
    e.cancelBubble = true
    onSelect()
  }

  const handleTap = (e: Konva.KonvaEventObject<TouchEvent>) => {
    e.cancelBubble = true
    onSelect()
  }

  const handleDragEnd = (e: Konva.KonvaEventObject<DragEvent>) => {
    onUpdate({ ...element, x: e.target.x(), y: e.target.y() })
  }

  // Transformer завершил масштаб / поворот — сохраняем новые значения
  const handleTransformEnd = (e: Konva.KonvaEventObject<Event>) => {
    const node = e.target
    onUpdate({
      ...element,
      x:        node.x(),
      y:        node.y(),
      rotation: node.rotation(),
      scale:    node.scaleX(), // keepRatio=true → scaleX === scaleY
    })
    // Сбрасываем scale узла: react-konva сам применит element.scale через prop
    node.scaleX(1)
    node.scaleY(1)
  }

  return (
    <Group
      id={element.id}
      x={element.x}
      y={element.y}
      rotation={element.rotation}
      scaleX={element.scale}
      scaleY={element.scale}
      listening={activeTool === 'select'}
      draggable={activeTool === 'select'}
      onClick={handleClick}
      onTap={handleTap}
      onDragEnd={handleDragEnd}
      onTransformEnd={handleTransformEnd}
    >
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

      {/* Зона клика / перетаскивания */}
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
