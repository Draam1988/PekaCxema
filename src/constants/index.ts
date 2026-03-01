import type {
  ArrowColor,
  ArrowColorMeta,
  ShorelineType,
  ShorelineTypeMeta,
  SymbolMeta,
} from '@/types'

// ─── Библиотека символов ──────────────────────────────────────────────────────

export const SYMBOL_LIBRARY: SymbolMeta[] = [
  // Опасности
  { type: 'rock_above',  label: 'Камень надводный',  group: 'danger' },
  { type: 'rock_below',  label: 'Камень подводный',  group: 'danger' },
  { type: 'hole',        label: 'Бочка / Котёл',     group: 'danger' },
  { type: 'wave',        label: 'Вал',               group: 'danger' },
  { type: 'drop',        label: 'Слив',              group: 'danger' },
  { type: 'pillar',      label: 'Прижим',            group: 'danger' },
  { type: 'logjam',      label: 'Завал',             group: 'danger' },
  { type: 'riffle',      label: 'Шивера',            group: 'danger' },
  { type: 'shoal',       label: 'Мель',              group: 'danger' },
  // Тактика
  { type: 'eddy',         label: 'Улово',                    group: 'tactic' },
  { type: 'scout_point',  label: 'Точка осмотра',            group: 'tactic' },
  { type: 'safety_shore', label: 'Страховка береговая',      group: 'tactic' },
  { type: 'safety_boat',  label: 'Страховка судно',          group: 'tactic' },
  { type: 'start_eddy',   label: 'Стартовая чалка',         group: 'tactic' },
  { type: 'finish_eddy',  label: 'Финишная чалка',          group: 'tactic' },
]

export const DANGER_SYMBOLS = SYMBOL_LIBRARY.filter(s => s.group === 'danger')
export const TACTIC_SYMBOLS = SYMBOL_LIBRARY.filter(s => s.group === 'tactic')

// ─── Цвета стрелок ────────────────────────────────────────────────────────────

export const ARROW_COLORS: ArrowColorMeta[] = [
  { color: 'blue',   label: 'Основная трасса',      hex: '#2563eb' },
  { color: 'orange', label: 'Запасная трасса',       hex: '#ea580c' },
  { color: 'green',  label: 'Осмотр пешком',         hex: '#16a34a' },
  { color: 'red',    label: 'Опасно / не ходить',    hex: '#dc2626' },
]

export const ARROW_COLOR_HEX: Record<ArrowColor, string> = {
  blue:   '#2563eb',
  orange: '#ea580c',
  green:  '#16a34a',
  red:    '#dc2626',
}

// ─── Типы линии берега ────────────────────────────────────────────────────────

export const SHORELINE_TYPES: ShorelineTypeMeta[] = [
  { type: 'gentle', label: 'Пологий берег'  },
  { type: 'cliff',  label: 'Обрыв / Скала'  },
  { type: 'forest', label: 'Лес / Кусты'    },
]

export const SHORELINE_COLOR: Record<ShorelineType, string> = {
  gentle: '#92400e',
  cliff:  '#374151',
  forest: '#166534',
}

// ─── Размеры и умолчания ──────────────────────────────────────────────────────

export const CANVAS_DEFAULTS = {
  width: 2400,
  height: 1600,
  backgroundColor: '#e8f4f8',  // Светло-голубой — цвет воды
} as const

export const ELEMENT_DEFAULTS = {
  symbolSize: 48,    // px на канвасе
  minScale: 0.1,
  maxScale: 5,
  defaultScale: 1,
  defaultRotation: 0,
} as const

export const STAGE_DEFAULTS = {
  scale: 0.7,
  minScale: 0.1,
  maxScale: 4,
  scaleStep: 0.1,
} as const

export const ARROW_DEFAULTS = {
  strokeWidth: 3,
  pointerLength: 14,
  pointerWidth: 10,
  hitStrokeWidth: 12,  // Расширенная зона клика
} as const

export const SHORELINE_DEFAULTS = {
  strokeWidth: 3,
  notchSpacing: 16,   // px между насечками (обрыв)
  notchLength: 10,    // длина насечки
  bumpSpacing: 16,    // px между кочками (лес)
  bumpRadius: 5,      // радиус кочки
  hitStrokeWidth: 12,
} as const
