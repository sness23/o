import fs from 'fs/promises'
import path from 'path'

const VAULTS_PATH = process.env.VAULTS_PATH || '/Users/sness/data/vaults'
const MAX_NODES = 100

interface Link {
  target: string
  display?: string
  line: number
}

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

interface Graph {
  nodes: GraphNode[]
  links: GraphLink[]
}

export class LinkService {
  private wikiLinkRegex = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g

  private safePath(relativePath: string): string {
    const normalized = path.normalize(relativePath).replace(/^(\.\.(\/|\\|$))+/, '')
    const fullPath = path.join(VAULTS_PATH, normalized)

    if (!fullPath.startsWith(VAULTS_PATH)) {
      throw new Error('Invalid path')
    }

    return fullPath
  }

  async getLinks(relativePath: string): Promise<Link[]> {
    const fullPath = this.safePath(relativePath)
    const content = await fs.readFile(fullPath, 'utf-8')

    const links: Link[] = []
    const lines = content.split('\n')

    lines.forEach((line, lineNum) => {
      let match
      while ((match = this.wikiLinkRegex.exec(line)) !== null) {
        links.push({
          target: match[1],
          display: match[2],
          line: lineNum + 1,
        })
      }
    })

    return links
  }

  private resolveLink(fromPath: string, linkTarget: string): string {
    // Handle absolute paths (starting with /)
    if (linkTarget.startsWith('/')) {
      return linkTarget.slice(1)
    }

    // Handle vault prefixes (vault:path)
    if (linkTarget.includes(':')) {
      const [vault, rest] = linkTarget.split(':', 2)
      return `${vault}/${rest}`
    }

    // Relative path from current directory
    const fromDir = path.dirname(fromPath)
    return path.join(fromDir, linkTarget)
  }

  private async fileExists(relativePath: string): Promise<boolean> {
    try {
      // Try with .md extension
      const withMd = relativePath.endsWith('.md') ? relativePath : `${relativePath}.md`
      const fullPath = this.safePath(withMd)
      await fs.access(fullPath)
      return true
    } catch {
      try {
        // Try without extension
        const fullPath = this.safePath(relativePath)
        await fs.access(fullPath)
        return true
      } catch {
        return false
      }
    }
  }

  async getDirectoryGraph(dirPath: string): Promise<Graph> {
    const nodes: Map<string, GraphNode> = new Map()
    const links: GraphLink[] = []

    const fullDir = this.safePath(dirPath)

    // Get all .md files in directory
    const mdFiles: string[] = []
    const walkDir = async (dir: string, relativeTo: string) => {
      try {
        const entries = await fs.readdir(dir, { withFileTypes: true })
        for (const entry of entries) {
          if (entry.name.startsWith('.')) continue
          const fullPath = path.join(dir, entry.name)
          const relPath = path.join(relativeTo, entry.name)

          if (entry.isDirectory()) {
            await walkDir(fullPath, relPath)
          } else if (entry.name.endsWith('.md')) {
            mdFiles.push(relPath)
          }
        }
      } catch (err) {
        // Skip unreadable directories
      }
    }

    await walkDir(fullDir, dirPath)

    // Create nodes for all md files
    for (const file of mdFiles) {
      nodes.set(file, {
        id: file,
        name: path.basename(file, '.md'),
        depth: 0,
        exists: true,
      })
    }

    // Find links between files in this directory
    for (const file of mdFiles) {
      try {
        const fileLinks = await this.getLinks(file)
        for (const link of fileLinks) {
          const resolvedPath = this.resolveLink(file, link.target)
          const normalizedPath = resolvedPath.endsWith('.md') ? resolvedPath : `${resolvedPath}.md`

          // Only include links to files within this directory
          if (nodes.has(normalizedPath)) {
            links.push({
              source: file,
              target: normalizedPath,
            })
          }
        }
      } catch (err) {
        // Skip files we can't read
      }
    }

    return {
      nodes: Array.from(nodes.values()),
      links,
    }
  }

  async getGraph(relativePath: string, maxDepth: number): Promise<Graph> {
    const nodes: Map<string, GraphNode> = new Map()
    const links: GraphLink[] = []
    const visited = new Set<string>()
    const queue: Array<{ path: string; depth: number }> = []

    // Add root node
    const rootName = path.basename(relativePath, '.md')
    nodes.set(relativePath, {
      id: relativePath,
      name: rootName,
      depth: 0,
      exists: true,
    })
    queue.push({ path: relativePath, depth: 0 })
    visited.add(relativePath)

    while (queue.length > 0 && nodes.size < MAX_NODES) {
      const { path: currentPath, depth } = queue.shift()!

      if (depth >= maxDepth) continue

      try {
        const fileLinks = await this.getLinks(currentPath)

        for (const link of fileLinks) {
          const resolvedPath = this.resolveLink(currentPath, link.target)
          const normalizedPath = resolvedPath.endsWith('.md') ? resolvedPath : `${resolvedPath}.md`

          if (!nodes.has(normalizedPath)) {
            const exists = await this.fileExists(resolvedPath)
            nodes.set(normalizedPath, {
              id: normalizedPath,
              name: path.basename(resolvedPath, '.md'),
              depth: depth + 1,
              exists,
            })

            if (exists && !visited.has(normalizedPath)) {
              visited.add(normalizedPath)
              queue.push({ path: normalizedPath, depth: depth + 1 })
            }
          }

          links.push({
            source: currentPath,
            target: normalizedPath,
          })

          if (nodes.size >= MAX_NODES) break
        }
      } catch (err) {
        // File might not exist or be readable, skip it
        console.warn(`Could not read links from ${currentPath}:`, err)
      }
    }

    return {
      nodes: Array.from(nodes.values()),
      links,
    }
  }
}
