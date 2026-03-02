import type { AppState, ArrowColor, ElementType, PageFormat, ShorelineType, ToolMode } from '@/types'
import { ARROW_COLORS, COURSE_SYMBOLS, DANGER_SYMBOLS, PAGE_FORMATS, SHORELINE_TYPES, TACTIC_SYMBOLS } from '@/constants'
import { SymbolIcon } from '@/assets/icons/SymbolIcon'
import styles from './Toolbar.module.css'

// ─── Inline icons for tool buttons ───────────────────────────────────────────

function SelectIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M3 2 L3 13 L6 10 L8 14 L10 13 L8 9 L12 9 Z" fill="currentColor" />
    </svg>
  )
}

function ArrowToolIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M3 13 Q9 7 13 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M9 3 L13 3 L13 7"
        stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ShorelineToolIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M1 7 L4 4 L7 7 L10 4 L13 7 L16 4"
        stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="1" y1="11" x2="15" y2="11" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

// ─── DragStart handler ────────────────────────────────────────────────────────

function handleDragStart(e: React.DragEvent<HTMLDivElement>, type: ElementType) {
  // 'text/plain' — самый совместимый формат; нестандартные ключи могут игнорироваться браузером
  e.dataTransfer.setData('text/plain', type)
  e.dataTransfer.effectAllowed = 'copy'
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface Props {
  state: Pick<AppState, 'activeTool' | 'activeArrowColor' | 'activeShorelineType' | 'activeFormat'>
  onSetTool: (tool: ToolMode) => void
  onSetArrowColor: (color: ArrowColor) => void
  onSetShorelineType: (type: ShorelineType) => void
  onSetFormat: (format: PageFormat) => void
  onClearAll: () => void
  onExportPng: () => void
  onExportPdf: () => void
}

// ─── Component ────────────────────────────────────────────────────────────────

export function Toolbar({
  state,
  onSetTool,
  onSetArrowColor,
  onSetShorelineType,
  onSetFormat,
  onClearAll,
  onExportPng,
  onExportPdf,
}: Props) {
  return (
    <aside className={styles.sidebar}>

      {/* Header */}
      <div className={styles.header}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path d="M2 12 Q6 5 12 12 Q18 19 22 12"
            stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
        <span className={styles.title}>РекаСхема</span>
      </div>

      {/* Scrollable content */}
      <div className={styles.content}>

        {/* ── Формат листа ── */}
        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>Формат листа</h3>
          <select
            className={styles.formatSelect}
            value={state.activeFormat}
            onChange={e => onSetFormat(e.target.value as PageFormat)}
          >
            {PAGE_FORMATS.map(({ format, label }) => (
              <option key={format} value={format}>{label}</option>
            ))}
          </select>
        </section>

        {/* ── Инструменты ── */}
        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>Инструмент</h3>
          <div className={styles.toolGroup}>
            {([
              { mode: 'select' as ToolMode,    label: 'Выбор',    Icon: SelectIcon },
              { mode: 'arrow' as ToolMode,     label: 'Стрелка',  Icon: ArrowToolIcon },
              { mode: 'shoreline' as ToolMode, label: 'Берег',    Icon: ShorelineToolIcon },
            ] as const).map(({ mode, label, Icon }) => (
              <button
                key={mode}
                className={`${styles.toolBtn} ${state.activeTool === mode ? styles.toolBtnActive : ''}`}
                onClick={() => onSetTool(mode)}
              >
                <Icon />
                {label}
              </button>
            ))}
          </div>
        </section>

        {/* ── Цвет стрелки (только для инструмента "Стрелка") ── */}
        {state.activeTool === 'arrow' && (
          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Цвет траектории</h3>
            <div className={styles.colorGroup}>
              {ARROW_COLORS.map(({ color, label, hex }) => (
                <button
                  key={color}
                  className={`${styles.colorBtn} ${state.activeArrowColor === color ? styles.colorBtnActive : ''}`}
                  onClick={() => onSetArrowColor(color)}
                  title={label}
                >
                  <span className={styles.colorDot} style={{ backgroundColor: hex }} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* ── Тип берега (только для инструмента "Берег") ── */}
        {state.activeTool === 'shoreline' && (
          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Тип берега</h3>
            <div className={styles.shoreGroup}>
              {SHORELINE_TYPES.map(({ type, label }) => (
                <button
                  key={type}
                  className={`${styles.shoreBtn} ${state.activeShorelineType === type ? styles.shoreBtnActive : ''}`}
                  onClick={() => onSetShorelineType(type)}
                >
                  {label}
                </button>
              ))}
            </div>
          </section>
        )}

        {/* ── Опасности ── */}
        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>Опасности</h3>
          <div className={styles.symbolGrid}>
            {DANGER_SYMBOLS.map(sym => (
              <div
                key={sym.type}
                className={styles.symbolItem}
                draggable
                onDragStart={e => handleDragStart(e, sym.type)}
                title={sym.label}
              >
                <div className={styles.symbolIcon}>
                  <SymbolIcon type={sym.type} size={28} />
                </div>
                <span className={styles.symbolLabel}>{sym.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ── Тактика ── */}
        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>Тактика</h3>
          <div className={styles.symbolGrid}>
            {TACTIC_SYMBOLS.map(sym => (
              <div
                key={sym.type}
                className={styles.symbolItem}
                draggable
                onDragStart={e => handleDragStart(e, sym.type)}
                title={sym.label}
              >
                <div className={styles.symbolIcon}>
                  <SymbolIcon type={sym.type} size={28} />
                </div>
                <span className={styles.symbolLabel}>{sym.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ── Трасса ── */}
        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>Трасса</h3>
          <div className={styles.symbolGrid}>
            {COURSE_SYMBOLS.map(sym => (
              <div
                key={sym.type}
                className={styles.symbolItem}
                draggable
                onDragStart={e => handleDragStart(e, sym.type)}
                title={sym.label}
              >
                <div className={styles.symbolIcon}>
                  <SymbolIcon type={sym.type} size={28} />
                </div>
                <span className={styles.symbolLabel}>{sym.label}</span>
              </div>
            ))}
          </div>
        </section>

      </div>{/* end .content */}

      {/* Footer — действия */}
      <div className={styles.footer}>
        <button className={styles.exportBtn} onClick={onExportPng}>
          Экспорт PNG
        </button>
        <button className={styles.exportBtn} onClick={onExportPdf}>
          Экспорт PDF
        </button>
        <button
          className={styles.clearBtn}
          onClick={() => {
            if (window.confirm('Очистить канвас? Все элементы будут удалены.')) onClearAll()
          }}
        >
          Очистить канвас
        </button>
      </div>

    </aside>
  )
}
