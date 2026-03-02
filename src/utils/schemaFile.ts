import type { AppState, CanvasElement, PageFormat } from '@/types'

// ─── File format ─────────────────────────────────────────────────────────────

export const SCHEMA_VERSION = 1

export interface SchemaFile {
  version: number
  format:  PageFormat
  elements: CanvasElement[]
}

// ─── Save ─────────────────────────────────────────────────────────────────────

export function downloadSchema(state: AppState): void {
  const data: SchemaFile = {
    version:  SCHEMA_VERSION,
    format:   state.activeFormat,
    elements: state.elements,
  }

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a')
  a.href     = url
  a.download = 'река-схема.json'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

// ─── Load ─────────────────────────────────────────────────────────────────────

/** Returns parsed schema or null if the file is invalid / unrecognised. */
export function parseSchema(json: string): SchemaFile | null {
  try {
    const data = JSON.parse(json)
    if (typeof data !== 'object' || data === null)   return null
    if (typeof data.format !== 'string')             return null
    if (!Array.isArray(data.elements))               return null
    // Accept version 1 (future versions can be migrated here)
    return data as SchemaFile
  } catch {
    return null
  }
}

/** Reads a File object and resolves with the parsed schema (or null). */
export function readSchemaFile(file: File): Promise<SchemaFile | null> {
  return new Promise(resolve => {
    const reader = new FileReader()
    reader.onload  = e => resolve(parseSchema(e.target?.result as string ?? ''))
    reader.onerror = () => resolve(null)
    reader.readAsText(file)
  })
}
