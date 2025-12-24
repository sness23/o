import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import './GraphPanel.css'

interface GraphNode {
  id: string
  name: string
  depth: number
  exists: boolean
}

interface GraphLink {
  source: string
  target: string
}

interface GraphPanelProps {
  filePath: string | null
  isDirectory: boolean
  isOpen: boolean
  onToggle: () => void
}

export default function GraphPanel({ filePath, isDirectory, isOpen, onToggle }: GraphPanelProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [depth, setDepth] = useState(3)
  const [nodes, setNodes] = useState<GraphNode[]>([])
  const [links, setLinks] = useState<GraphLink[]>([])

  useEffect(() => {
    if (filePath && isOpen) {
      if (isDirectory) {
        loadDirectoryGraph(filePath)
      } else {
        loadGraph(filePath, depth)
      }
    }
  }, [filePath, depth, isOpen, isDirectory])

  const loadGraph = async (path: string, d: number) => {
    try {
      const response = await fetch(`/api/graph?path=${encodeURIComponent(path)}&depth=${d}`)
      const data = await response.json()
      setNodes(data.nodes || [])
      setLinks(data.links || [])
    } catch (err) {
      console.error('Failed to load graph:', err)
    }
  }

  const loadDirectoryGraph = async (path: string) => {
    try {
      const response = await fetch(`/api/graph/directory?path=${encodeURIComponent(path)}`)
      const data = await response.json()
      setNodes(data.nodes || [])
      setLinks(data.links || [])
    } catch (err) {
      console.error('Failed to load directory graph:', err)
    }
  }

  useEffect(() => {
    if (!svgRef.current || nodes.length === 0) return

    const svg = d3.select(svgRef.current)
    const width = svgRef.current.clientWidth
    const height = svgRef.current.clientHeight

    svg.selectAll('*').remove()

    const g = svg.append('g')

    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 4])
      .on('zoom', (event) => g.attr('transform', event.transform))

    svg.call(zoom)

    const simulation = d3.forceSimulation(nodes as any)
      .force('link', d3.forceLink(links).id((d: any) => d.id).distance(80))
      .force('charge', d3.forceManyBody().strength(-200))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(25))

    const link = g.append('g')
      .selectAll('line')
      .data(links)
      .enter()
      .append('line')
      .attr('stroke', '#555')
      .attr('stroke-opacity', 0.6)

    const node = g.append('g')
      .selectAll('g')
      .data(nodes)
      .enter()
      .append('g')
      .call(d3.drag<any, any>()
        .on('start', (event, d: any) => {
          if (!event.active) simulation.alphaTarget(0.3).restart()
          d.fx = d.x
          d.fy = d.y
        })
        .on('drag', (event, d: any) => {
          d.fx = event.x
          d.fy = event.y
        })
        .on('end', (event, d: any) => {
          if (!event.active) simulation.alphaTarget(0)
          d.fx = null
          d.fy = null
        }))

    node.append('circle')
      .attr('r', (d: any) => d.depth === 0 ? 12 : 8)
      .attr('fill', (d: any) => d.depth === 0 ? '#4fc3f7' : d.exists ? '#81c784' : '#777')
      .attr('stroke', '#fff')
      .attr('stroke-width', 1.5)

    node.append('text')
      .text((d: any) => d.name)
      .attr('x', 14)
      .attr('y', 4)
      .attr('font-size', '11px')
      .attr('fill', '#ccc')

    simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y)

      node.attr('transform', (d: any) => `translate(${d.x},${d.y})`)
    })

    return () => simulation.stop()
  }, [nodes, links])

  return (
    <div className="graph-panel">
      <div className="graph-header">
        <button className="toggle-btn" onClick={onToggle}>
          {isOpen ? '>' : '<'} Graph
        </button>
        {isOpen && !isDirectory && (
          <div className="depth-control">
            <label>Depth: {depth}</label>
            <input
              type="range"
              min="1"
              max="11"
              value={depth}
              onChange={(e) => setDepth(parseInt(e.target.value))}
            />
          </div>
        )}
        {isOpen && isDirectory && (
          <div className="depth-control">
            <label>Directory: {filePath}</label>
          </div>
        )}
      </div>
      {isOpen && <svg ref={svgRef} className="graph-svg" />}
    </div>
  )
}
