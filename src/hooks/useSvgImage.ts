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

    const markup = renderToStaticMarkup(createElement(SymbolIcon, { type, size }))
    const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`

    const img = new window.Image(size, size)
    img.onload = () => {
      cache.set(key, img)
      setImage(img)
    }
    img.src = dataUrl
  }, [key, type, size])

  return image
}
