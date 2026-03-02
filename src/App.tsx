import { useEffect, useRef } from 'react'
import { useAppState } from '@/store/useAppState'
import { Toolbar } from '@/components/Toolbar/Toolbar'
import { CanvasEditor, type CanvasEditorHandle } from '@/components/Canvas/CanvasEditor'
import { downloadSchema, readSchemaFile } from '@/utils/schemaFile'
import styles from './App.module.css'

function App() {
  const {
    state,
    setTool,
    setArrowColor,
    setShorelineType,
    setFormat,
    addElement,
    updateElement,
    selectElement,
    setStageTransform,
    deleteSelected,
    clearAll,
    loadSchema,
  } = useAppState()

  const canvasRef   = useRef<CanvasEditorHandle>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Стабильная ссылка на deleteSelected для keyboard-хендлера
  const deleteSelectedRef = useRef(deleteSelected)
  deleteSelectedRef.current = deleteSelected

  // Delete/Backspace удаляет выбранный элемент
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Delete' && e.key !== 'Backspace') return
      if (e.target instanceof HTMLInputElement) return
      if (e.target instanceof HTMLTextAreaElement) return
      deleteSelectedRef.current()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const handleExportPng = () => canvasRef.current?.exportPng()
  const handleExportPdf = () => canvasRef.current?.exportPdf()

  const handleSaveSchema = () => downloadSchema(state)

  const handleOpenSchema = () => fileInputRef.current?.click()

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const schema = await readSchemaFile(file)
    if (schema) {
      loadSchema(schema)
    } else {
      alert('Не удалось прочитать файл. Убедитесь, что это корректная схема РекаСхема.')
    }
    // Reset input so the same file can be reopened again
    e.target.value = ''
  }

  return (
    <div className={styles.app}>
      {/* Hidden file input for schema loading */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />
      <Toolbar
        state={state}
        onSetTool={setTool}
        onSetArrowColor={setArrowColor}
        onSetShorelineType={setShorelineType}
        onSetFormat={setFormat}
        onClearAll={clearAll}
        onSaveSchema={handleSaveSchema}
        onOpenSchema={handleOpenSchema}
        onExportPng={handleExportPng}
        onExportPdf={handleExportPdf}
      />
      <CanvasEditor
        ref={canvasRef}
        state={state}
        onAddElement={addElement}
        onUpdateElement={updateElement}
        onSelectElement={selectElement}
        onSetStageTransform={setStageTransform}
      />
    </div>
  )
}

export default App
