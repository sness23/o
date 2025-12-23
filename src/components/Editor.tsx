import { useEffect, useRef, useState } from 'react'
import { EditorView, basicSetup } from 'codemirror'
import { markdown } from '@codemirror/lang-markdown'
import { EditorState } from '@codemirror/state'
import { oneDark } from '@codemirror/theme-one-dark'
import './Editor.css'

interface EditorProps {
  filePath: string | null
}

export default function Editor({ filePath }: EditorProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<EditorView | null>(null)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const saveTimeoutRef = useRef<number | null>(null)

  useEffect(() => {
    if (!containerRef.current) return

    const view = new EditorView({
      state: EditorState.create({
        doc: '',
        extensions: [
          basicSetup,
          markdown(),
          oneDark,
          EditorView.updateListener.of((update) => {
            if (update.docChanged && filePath) {
              // Debounced auto-save
              if (saveTimeoutRef.current) {
                clearTimeout(saveTimeoutRef.current)
              }
              saveTimeoutRef.current = window.setTimeout(() => {
                saveFile(filePath, update.state.doc.toString())
              }, 2000)
            }
          }),
        ],
      }),
      parent: containerRef.current,
    })

    viewRef.current = view

    return () => {
      view.destroy()
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (filePath) {
      loadFile(filePath)
    } else if (viewRef.current) {
      viewRef.current.dispatch({
        changes: { from: 0, to: viewRef.current.state.doc.length, insert: '' },
      })
    }
  }, [filePath])

  const loadFile = async (path: string) => {
    setLoading(true)
    try {
      const response = await fetch(`/api/file?path=${encodeURIComponent(path)}`)
      const data = await response.json()
      if (viewRef.current) {
        viewRef.current.dispatch({
          changes: { from: 0, to: viewRef.current.state.doc.length, insert: data.raw || '' },
        })
      }
    } catch (err) {
      console.error('Failed to load file:', err)
    }
    setLoading(false)
  }

  const saveFile = async (path: string, content: string) => {
    setSaving(true)
    try {
      await fetch(`/api/file?path=${encodeURIComponent(path)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      })
    } catch (err) {
      console.error('Failed to save file:', err)
    }
    setSaving(false)
  }

  return (
    <div className="editor-container">
      <div className="editor-header">
        <span className="file-name">{filePath || 'No file selected'}</span>
        {saving && <span className="save-indicator">Saving...</span>}
        {loading && <span className="save-indicator">Loading...</span>}
      </div>
      <div ref={containerRef} className="editor-content" />
    </div>
  )
}
