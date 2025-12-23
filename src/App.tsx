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
    />
  )
}
