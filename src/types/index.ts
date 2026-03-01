// ─── Перечисления ────────────────────────────────────────────────────────────

export type ElementType =
  // Опасности
  | 'rock_above'       // Камень надводный
  | 'rock_below'       // Камень подводный
  | 'hole'             // Бочка / Котёл
  | 'wave'             // Вал
  | 'drop'             // Слив
  | 'pillar'           // Прижим
  | 'logjam'           // Завал
  | 'riffle'           // Шивера
  | 'shoal'            // Мель
  // Тактика
  | 'eddy'             // Улово
  | 'scout_point'      // Точка осмотра
  | 'safety_shore'     // Страховка береговая
  | 'safety_boat'      // Страховка судно
  | 'start_eddy'       // Стартовая чалка
  | 'finish_eddy'      // Финишная чалка
  // Трасса
  | 'buoy_1'           // Буй №1
  | 'buoy_2'           // Буй №2
  | 'buoy_3'           // Буй №3
  | 'buoy_4'           // Буй №4
  | 'gate_red'         // Ворота красные
  | 'gate_green'       // Ворота зелёные

export type ArrowColor =
  | 'blue'    // Основная трасса
  | 'orange'  // Запасная / альтернатива
  | 'green'   // Осмотр пешком
  | 'red'     // Опасно / не ходить

export type ShorelineType =
  | 'gentle'  // Пологий берег
  | 'cliff'   // Обрыв / Скала
  | 'forest'  // Лес / Кусты

export type ToolMode =
  | 'select'
  | 'arrow'
  | 'shoreline'

export type PageFormat =
  | 'a4-landscape'  // A4 альбомная
  | 'a4-portrait'   // A4 книжная
  | 'a5-landscape'  // A5 альбомная
  | 'square'        // 1:1 квадрат
  | 'free'          // Произвольный

// ─── Базовый интерфейс элемента канваса ──────────────────────────────────────

interface BaseCanvasElement {
  id: string
  x: number
  y: number
}

// ─── Конкретные элементы ──────────────────────────────────────────────────────

export interface SymbolElement extends BaseCanvasElement {
  kind: 'symbol'
  type: ElementType
  rotation: number
  scale: number
}

export interface ArrowElement extends BaseCanvasElement {
  kind: 'arrow'
  points: number[]   // [x1, y1, x2, y2, ...] в координатах канваса
  color: ArrowColor
}

export interface ShorelineElement extends BaseCanvasElement {
  kind: 'shoreline'
  points: number[]   // [x1, y1, x2, y2, ...] в координатах канваса
  shoreType: ShorelineType
}

// Дискриминированный union всех элементов
export type CanvasElement = SymbolElement | ArrowElement | ShorelineElement

// ─── Состояние приложения ─────────────────────────────────────────────────────

export interface AppState {
  elements: CanvasElement[]
  selectedId: string | null
  activeTool: ToolMode
  activeArrowColor: ArrowColor
  activeShorelineType: ShorelineType
  activeFormat: PageFormat
  // Состояние канваса
  stageScale: number
  stageX: number
  stageY: number
}

// ─── Вспомогательные типы ─────────────────────────────────────────────────────

export interface SymbolMeta {
  type: ElementType
  label: string
  group: 'danger' | 'tactic' | 'course'
}

export interface PageFormatMeta {
  format: PageFormat
  label: string
  width: number   // px при 96 DPI (0 = произвольный)
  height: number  // px при 96 DPI (0 = произвольный)
}

export interface ArrowColorMeta {
  color: ArrowColor
  label: string
  hex: string
}

export interface ShorelineTypeMeta {
  type: ShorelineType
  label: string
}
