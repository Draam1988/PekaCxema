import { useEffect, useRef } from 'react'
import { useAppState } from '@/store/useAppState'
import { Toolbar } from '@/components/Toolbar/Toolbar'
import { CanvasEditor, type CanvasEditorHandle } from '@/components/Canvas/CanvasEditor'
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
  } = useAppState()

  const canvasRef = useRef<CanvasEditorHandle>(null)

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

  return (
    <div className={styles.app}>
      <Toolbar
        state={state}
        onSetTool={setTool}
        onSetArrowColor={setArrowColor}
        onSetShorelineType={setShorelineType}
        onSetFormat={setFormat}
        onClearAll={clearAll}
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
