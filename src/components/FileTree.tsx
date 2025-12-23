import { useEffect, useState, useCallback } from 'react'
import { Tree, NodeRendererProps } from 'react-arborist'
import './FileTree.css'

interface FileNode {
  id: string
  name: string
  isLeaf: boolean
  children?: FileNode[]
}

interface FileTreeProps {
  onFileSelect: (path: string | null) => void
  selectedPath: string | null
}

function Node({ node, style, dragHandle }: NodeRendererProps<FileNode>) {
  return (
    <div
      ref={dragHandle}
      style={style}
      className={`tree-node ${node.isSelected ? 'selected' : ''}`}
      onClick={() => node.isLeaf && node.select()}
    >
      <span className="node-icon">
        {node.isLeaf ? '📄' : node.isOpen ? '📂' : '📁'}
      </span>
      <span className="node-name">{node.data.name}</span>
    </div>
  )
}

export default function FileTree({ onFileSelect, selectedPath }: FileTreeProps) {
  const [data, setData] = useState<FileNode[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadTree('')
  }, [])

  const loadTree = async (path: string) => {
    try {
      const response = await fetch(`/api/tree?path=${encodeURIComponent(path)}`)
      const result = await response.json()
      if (path === '') {
        setData(result.entries)
      }
      setLoading(false)
    } catch (err) {
      console.error('Failed to load tree:', err)
      setLoading(false)
    }
  }

  const handleSelect = useCallback((nodes: any[]) => {
    if (nodes.length > 0 && nodes[0].isLeaf) {
      onFileSelect(nodes[0].id)
    }
  }, [onFileSelect])

  if (loading) {
    return <div className="file-tree loading">Loading...</div>
  }

  return (
    <div className="file-tree">
      <div className="tree-header">Files</div>
      <Tree
        data={data}
        openByDefault={false}
        width="100%"
        height={window.innerHeight - 40}
        indent={16}
        rowHeight={28}
        onSelect={handleSelect}
      >
        {Node}
      </Tree>
    </div>
  )
}
