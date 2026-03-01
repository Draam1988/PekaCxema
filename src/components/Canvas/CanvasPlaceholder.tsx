import type { PageFormat } from '@/types'
import { PAGE_FORMATS } from '@/constants'
import styles from './CanvasPlaceholder.module.css'

interface Props {
  activeFormat: PageFormat
  onDrop?: (e: React.DragEvent<HTMLDivElement>) => void
}

export function CanvasPlaceholder({ activeFormat, onDrop }: Props) {
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
  }

  const formatInfo = activeFormat !== 'free'
    ? PAGE_FORMATS.find(f => f.format === activeFormat)
    : null

  return (
    <div
      className={styles.canvas}
      onDragOver={handleDragOver}
      onDrop={onDrop}
    >
      {formatInfo && (
        <div
          className={styles.artboard}
          style={{ aspectRatio: `${formatInfo.width} / ${formatInfo.height}` }}
        />
      )}
      <div className={styles.hint}>
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none" opacity="0.4">
          <path d="M6 30 Q14 14 24 24 Q34 34 42 14"
            stroke="#1e40af" strokeWidth="3" strokeLinecap="round" />
          <circle cx="16" cy="28" r="5" fill="#6b7280" />
          <path d="M4 38 Q10 34 16 38 Q22 42 28 38 Q34 34 40 38 Q44 36 44 38"
            stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <p className={styles.hintText}>Перетащите символ из панели на канвас</p>
        <p className={styles.hintSub}>Редактор канваса — этап 4</p>
      </div>
    </div>
  )
}
