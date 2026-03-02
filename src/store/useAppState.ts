import { useReducer } from 'react'
import type { AppState, CanvasElement, ToolMode, ArrowColor, ShorelineType, PageFormat } from '@/types'
import type { SchemaFile } from '@/utils/schemaFile'
import { STAGE_DEFAULTS, PAGE_FORMAT_DEFAULT } from '@/constants'

// ─── Actions ─────────────────────────────────────────────────────────────────

type Action =
  | { type: 'ADD_ELEMENT'; payload: CanvasElement }
  | { type: 'DELETE_ELEMENT'; payload: string }
  | { type: 'DELETE_SELECTED' }
  | { type: 'CLEAR_ALL' }
  | { type: 'SELECT_ELEMENT'; payload: string | null }
  | { type: 'UPDATE_ELEMENT'; payload: CanvasElement }
  | { type: 'SET_TOOL'; payload: ToolMode }
  | { type: 'SET_ARROW_COLOR'; payload: ArrowColor }
  | { type: 'SET_SHORELINE_TYPE'; payload: ShorelineType }
  | { type: 'SET_STAGE_TRANSFORM'; payload: { scale: number; x: number; y: number } }
  | { type: 'SET_FORMAT'; payload: PageFormat }
  | { type: 'LOAD_SCHEMA'; payload: SchemaFile }

// ─── Initial state ────────────────────────────────────────────────────────────

const initialState: AppState = {
  elements: [],
  selectedId: null,
  activeTool: 'select',
  activeArrowColor: 'blue',
  activeShorelineType: 'gentle',
  activeFormat: PAGE_FORMAT_DEFAULT,
  stageScale: STAGE_DEFAULTS.scale,
  stageX: 0,
  stageY: 0,
}

// ─── Reducer ──────────────────────────────────────────────────────────────────

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'ADD_ELEMENT':
      return { ...state, elements: [...state.elements, action.payload] }

    case 'DELETE_ELEMENT':
      return {
        ...state,
        elements: state.elements.filter(el => el.id !== action.payload),
        selectedId: state.selectedId === action.payload ? null : state.selectedId,
      }

    case 'DELETE_SELECTED':
      if (state.selectedId === null) return state
      return {
        ...state,
        elements: state.elements.filter(el => el.id !== state.selectedId),
        selectedId: null,
      }

    case 'CLEAR_ALL':
      return { ...state, elements: [], selectedId: null }

    case 'SELECT_ELEMENT':
      return { ...state, selectedId: action.payload }

    case 'UPDATE_ELEMENT':
      return {
        ...state,
        elements: state.elements.map(el =>
          el.id === action.payload.id ? action.payload : el
        ),
      }

    case 'SET_TOOL':
      return { ...state, activeTool: action.payload, selectedId: null }

    case 'SET_ARROW_COLOR':
      return { ...state, activeArrowColor: action.payload }

    case 'SET_SHORELINE_TYPE':
      return { ...state, activeShorelineType: action.payload }

    case 'SET_STAGE_TRANSFORM':
      return {
        ...state,
        stageScale: action.payload.scale,
        stageX: action.payload.x,
        stageY: action.payload.y,
      }

    case 'SET_FORMAT':
      return { ...state, activeFormat: action.payload }

    case 'LOAD_SCHEMA':
      return {
        ...state,
        elements:    action.payload.elements,
        activeFormat: action.payload.format,
        selectedId:  null,
      }
  }
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useAppState() {
  const [state, dispatch] = useReducer(reducer, initialState)

  return {
    state,
    addElement:      (el: CanvasElement)                         => dispatch({ type: 'ADD_ELEMENT',       payload: el }),
    deleteElement:   (id: string)                                => dispatch({ type: 'DELETE_ELEMENT',    payload: id }),
    deleteSelected:  ()                                          => dispatch({ type: 'DELETE_SELECTED' }),
    selectElement:   (id: string | null)                         => dispatch({ type: 'SELECT_ELEMENT',    payload: id }),
    updateElement:   (el: CanvasElement)                         => dispatch({ type: 'UPDATE_ELEMENT',    payload: el }),
    setTool:         (tool: ToolMode)                            => dispatch({ type: 'SET_TOOL',          payload: tool }),
    setArrowColor:   (color: ArrowColor)                         => dispatch({ type: 'SET_ARROW_COLOR',   payload: color }),
    setShorelineType:(type: ShorelineType)                       => dispatch({ type: 'SET_SHORELINE_TYPE',payload: type }),
    setStageTransform:(scale: number, x: number, y: number)     => dispatch({ type: 'SET_STAGE_TRANSFORM',payload: { scale, x, y } }),
    setFormat:        (format: PageFormat)                       => dispatch({ type: 'SET_FORMAT',          payload: format }),
    clearAll:         ()                                         => dispatch({ type: 'CLEAR_ALL' }),
    loadSchema:       (schema: SchemaFile)                       => dispatch({ type: 'LOAD_SCHEMA', payload: schema }),
  }
}

export type AppActions = ReturnType<typeof useAppState>
