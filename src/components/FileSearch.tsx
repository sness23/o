import { useEffect, useState, useRef, useMemo } from 'react'
import FlexSearch from 'flexsearch'
import './FileSearch.css'

interface FileSearchProps {
  isOpen: boolean
  onClose: () => void
  onSelect: (path: string) => void
  currentPath: string | null
}

export default function FileSearch({ isOpen, onClose, onSelect, currentPath }: FileSearchProps) {
  const [query, setQuery] = useState('')
  const [files, setFiles] = useState<string[]>([])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const indexRef = useRef<FlexSearch.Index | null>(null)

  // Load files when opened
  useEffect(() => {
    if (isOpen && files.length === 0) {
      setLoading(true)
      fetch('/api/files')
        .then(res => res.json())
        .then(data => {
          const fileList = data.files || []
          setFiles(fileList)

          // Build FlexSearch index
          const index = new FlexSearch.Index({
            tokenize: 'forward',
            resolution: 3,
          })
          fileList.forEach((file: string, i: number) => {
            index.add(i, file)
          })
          indexRef.current = index

          setLoading(false)
        })
        .catch(() => setLoading(false))
    }
  }, [isOpen])

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setQuery('')
      setSelectedIndex(0)
      setTimeout(() => inputRef.current?.focus(), 10)
    }
  }, [isOpen])

  // Get current directory for prioritization
  const currentDir = currentPath ? currentPath.split('/').slice(0, -1).join('/') : ''

  // Filter and sort results
  const results = useMemo(() => {
    if (!query.trim()) {
      // Show files from current directory first when no query
      const sorted = [...files].sort((a, b) => {
        const aInCurrent = a.startsWith(currentDir + '/') || a.startsWith(currentDir)
        const bInCurrent = b.startsWith(currentDir + '/') || b.startsWith(currentDir)
        if (aInCurrent && !bInCurrent) return -1
        if (!aInCurrent && bInCurrent) return 1
        return a.localeCompare(b)
      })
      return sorted.slice(0, 50)
    }

    if (!indexRef.current) return []

    // FlexSearch returns array of indices
    const matches = indexRef.current.search(query, { limit: 100 }) as number[]
    const matchedFiles = matches.map(i => files[i])

    // Prioritize current directory matches
    return matchedFiles
      .sort((a, b) => {
        const aInCurrent = a.startsWith(currentDir + '/') || a.startsWith(currentDir)
        const bInCurrent = b.startsWith(currentDir + '/') || b.startsWith(currentDir)
        if (aInCurrent && !bInCurrent) return -1
        if (!aInCurrent && bInCurrent) return 1
        return 0
      })
      .slice(0, 50)
  }, [query, files, currentDir])

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex(i => Math.min(i + 1, results.length - 1))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex(i => Math.max(i - 1, 0))
      } else if (e.key === 'Enter' && results[selectedIndex]) {
        e.preventDefault()
        onSelect(results[selectedIndex])
        onClose()
      } else if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, results, selectedIndex, onSelect, onClose])

  // Reset selection when results change
  useEffect(() => {
    setSelectedIndex(0)
  }, [results])

  if (!isOpen) return null

  return (
    <div className="file-search-overlay" onClick={onClose}>
      <div className="file-search-modal" onClick={e => e.stopPropagation()}>
        <input
          ref={inputRef}
          type="text"
          className="file-search-input"
          placeholder="Search files..."
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
        <div className="file-search-results">
          {loading ? (
            <div className="file-search-loading">Loading files...</div>
          ) : results.length === 0 ? (
            <div className="file-search-empty">No files found</div>
          ) : (
            results.map((file, index) => (
              <div
                key={file}
                className={`file-search-item ${index === selectedIndex ? 'selected' : ''}`}
                onClick={() => {
                  onSelect(file)
                  onClose()
                }}
                onMouseEnter={() => setSelectedIndex(index)}
              >
                <span className="file-search-icon">📄</span>
                <span className="file-search-path">{file}</span>
              </div>
            ))
          )}
        </div>
        <div className="file-search-hint">
          <span>↑↓ navigate</span>
          <span>↵ select</span>
          <span>esc close</span>
        </div>
      </div>
    </div>
  )
}
