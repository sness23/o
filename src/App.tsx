import { useEffect, useState } from 'react'
import Layout from './components/Layout'
import FileTree from './components/FileTree'
import Editor from './components/Editor'
import GraphPanel from './components/GraphPanel'
import FileSearch from './components/FileSearch'
import { useAppStore } from './stores/appStore'
import './App.css'

export default function App() {
  const { selectedPath, isDirectory, setSelectedPath } = useAppStore()
  const [graphOpen, setGraphOpen] = useState(false)
  const [leftPanelOpen, setLeftPanelOpen] = useState(true)
  const [editorOpen, setEditorOpen] = useState(true)
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Alt+F for file search
      if (e.altKey && e.key.toLowerCase() === 'f') {
        e.preventDefault()
        setSearchOpen(prev => !prev)
        return
      }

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
    <>
      <Layout
        left={<FileTree onFileSelect={setSelectedPath} selectedPath={selectedPath} />}
        center={<Editor filePath={isDirectory ? null : selectedPath} />}
        right={
          <GraphPanel
            filePath={selectedPath}
            isDirectory={isDirectory}
            isOpen={graphOpen}
            onToggle={() => setGraphOpen(!graphOpen)}
          />
        }
        graphOpen={graphOpen}
        leftPanelOpen={leftPanelOpen}
        editorOpen={editorOpen}
      />
      <FileSearch
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelect={(path) => setSelectedPath(path, false)}
        currentPath={selectedPath}
      />
    </>
  )
}
