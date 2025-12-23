import { useEffect, useState } from 'react'
import Layout from './components/Layout'
import FileTree from './components/FileTree'
import Editor from './components/Editor'
import GraphPanel from './components/GraphPanel'
import { useAppStore } from './stores/appStore'
import './App.css'

export default function App() {
  const { selectedFile, setSelectedFile } = useAppStore()
  const [graphOpen, setGraphOpen] = useState(false)
  const [leftPanelOpen, setLeftPanelOpen] = useState(true)
  const [editorOpen, setEditorOpen] = useState(true)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.shiftKey && e.altKey) {
        if (e.key.toLowerCase() === 's') {
          e.preventDefault()
          setLeftPanelOpen(prev => !prev)
        } else if (e.key.toLowerCase() === 'g') {
          e.preventDefault()
          setGraphOpen(prev => !prev)
        } else if (e.key.toLowerCase() === 'x') {
          e.preventDefault()
          setEditorOpen(prev => !prev)
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <Layout
      left={<FileTree onFileSelect={setSelectedFile} selectedPath={selectedFile} />}
      center={<Editor filePath={selectedFile} />}
      right={
        <GraphPanel
          filePath={selectedFile}
          isOpen={graphOpen}
          onToggle={() => setGraphOpen(!graphOpen)}
        />
      }
      graphOpen={graphOpen}
      leftPanelOpen={leftPanelOpen}
      editorOpen={editorOpen}
    />
  )
}
