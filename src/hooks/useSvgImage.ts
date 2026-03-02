import { useState, useEffect } from 'react'
import type { ElementType } from '@/types'
import { getSymbolSvg } from '@/utils/getSymbolSvg'

// Кэш: не создаём лишние Image-объекты при повторных рендерах
const cache = new Map<string, HTMLImageElement>()

export function useSvgImage(type: ElementType, size: number): HTMLImageElement | null {
  const key = `${type}-${size}`
  const [image, setImage] = useState<HTMLImageElement | null>(() => cache.get(key) ?? null)

  useEffect(() => {
    if (cache.has(key)) {
      setImage(cache.get(key)!)
      return
    }

    let blobUrl = ''
    try {
      const svgMarkup = getSymbolSvg(type, size)
      const blob      = new Blob([svgMarkup], { type: 'image/svg+xml' })
      blobUrl         = URL.createObjectURL(blob)
    } catch (err) {
      console.error('[useSvgImage] SVG generation failed for', type, err)
      return
    }

    const img = new window.Image(size, size)
    img.onload = () => {
      URL.revokeObjectURL(blobUrl)
      cache.set(key, img)
      setImage(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(blobUrl)
      console.error('[useSvgImage] Image load failed for', type)
    }
    img.src = blobUrl
  }, [key, type, size])

  return image
}
