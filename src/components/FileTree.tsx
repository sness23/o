import { useEffect, useState, useCallback, useRef } from 'react'
import { Tree, NodeRendererProps, TreeApi } from 'react-arborist'
import './FileTree.css'

interface FileNode {
  id: string
  name: string
  isLeaf: boolean
  children?: FileNode[]
}

interface FileTreeProps {
  onFileSelect: (path: string | null, isDirectory: boolean) => void
  selectedPath: string | null
}

function Node({ node, style, dragHandle }: NodeRendererProps<FileNode>) {
  const handleClick = () => {
    node.select()
    if (!node.data.isLeaf) {
      node.toggle()
    }
  }

  return (
    <div
      ref={dragHandle}
      style={style}
      className={`tree-node ${node.isSelected ? 'selected' : ''}`}
      onClick={handleClick}
    >
      <span className="node-icon">
        {node.data.isLeaf ? '📄' : node.isOpen ? '📂' : '📁'}
      </span>
      <span className="node-name">{node.data.name}</span>
    </div>
  )
}

async function fetchChildren(path: string): Promise<FileNode[]> {
  const response = await fetch(`/api/tree?path=${encodeURIComponent(path)}`)
  const result = await response.json()
  return result.entries.map((entry: FileNode) => ({
    ...entry,
    children: entry.isLeaf ? undefined : [],
  }))
}

export default function FileTree({ onFileSelect, selectedPath }: FileTreeProps) {
  const [data, setData] = useState<FileNode[]>([])
  const [loading, setLoading] = useState(true)
  const treeRef = useRef<TreeApi<FileNode> | null>(null)

  useEffect(() => {
    fetchChildren('').then((entries) => {
      setData(entries.map(e => ({ ...e, children: e.isLeaf ? undefined : [] })))
      setLoading(false)
    }).catch((err) => {
      console.error('Failed to load tree:', err)
      setLoading(false)
    })
  }, [])

  const updateNodeChildren = (nodes: FileNode[], targetId: string, children: FileNode[]): FileNode[] => {
    return nodes.map(node => {
      if (node.id === targetId) {
        return { ...node, children }
      }
      if (node.children && node.children.length > 0) {
        return { ...node, children: updateNodeChildren(node.children, targetId, children) }
      }
      return node
    })
  }

  const handleToggle = useCallback(async (id: string) => {
    const node = treeRef.current?.get(id)
    if (!node || node.data.isLeaf) return

    // Only load if children array is empty (not yet loaded)
    if (node.data.children && node.data.children.length === 0) {
      const children = await fetchChildren(id)
      setData(prev => updateNodeChildren(prev, id, children))
    }
  }, [])

  const handleSelect = useCallback((nodes: any[]) => {
    if (nodes.length > 0) {
      onFileSelect(nodes[0].id, !nodes[0].data.isLeaf)
    }
  }, [onFileSelect])

  if (loading) {
    return <div className="file-tree loading">Loading...</div>
  }

  return (
    <div className="file-tree">
      <div className="tree-header">Files</div>
      <Tree
        ref={treeRef}
        data={data}
        openByDefault={false}
        width="100%"
        height={window.innerHeight - 40}
        indent={16}
        rowHeight={28}
        onSelect={handleSelect}
        onToggle={handleToggle}
      >
        {Node}
      </Tree>
    </div>
  )
}
