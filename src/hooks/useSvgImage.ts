import { useState, useEffect, createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import type { ElementType } from '@/types'
import { SymbolIcon } from '@/assets/icons/SymbolIcon'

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
      const markup = renderToStaticMarkup(createElement(SymbolIcon, { type, size }))
      const blob   = new Blob([markup], { type: 'image/svg+xml' })
      blobUrl      = URL.createObjectURL(blob)
    } catch (err) {
      console.error('[useSvgImage] SVG serialization failed for', type, err)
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
