import fs from 'fs/promises'
import path from 'path'
import matter from 'gray-matter'
import { LRUCache } from 'lru-cache'

const VAULTS_PATH = process.env.VAULTS_PATH || '/Users/sness/data/vaults'

interface FileNode {
  id: string
  name: string
  isLeaf: boolean
  children?: FileNode[]
}

interface FileContent {
  path: string
  frontmatter: Record<string, any>
  content: string
  raw: string
}

export class FileService {
  private cache: LRUCache<string, FileNode[]>

  constructor() {
    this.cache = new LRUCache({ max: 1000 })
  }

  private safePath(relativePath: string): string {
    // Security: prevent path traversal
    const normalized = path.normalize(relativePath).replace(/^(\.\.(\/|\\|$))+/, '')
    const fullPath = path.join(VAULTS_PATH, normalized)

    if (!fullPath.startsWith(VAULTS_PATH)) {
      throw new Error('Invalid path')
    }

    return fullPath
  }

  async listDirectory(relativePath: string): Promise<FileNode[]> {
    const cacheKey = relativePath || '__root__'

    const cached = this.cache.get(cacheKey)
    if (cached) {
      return cached
    }

    const fullPath = this.safePath(relativePath)

    try {
      const entries = await fs.readdir(fullPath, { withFileTypes: true })

      const nodes: FileNode[] = entries
        .filter(entry => !entry.name.startsWith('.'))
        .sort((a, b) => {
          // Directories first, then alphabetically
          if (a.isDirectory() && !b.isDirectory()) return -1
          if (!a.isDirectory() && b.isDirectory()) return 1
          return a.name.localeCompare(b.name)
        })
        .slice(0, 1000) // Limit to prevent huge directories
        .map(entry => ({
          id: relativePath ? `${relativePath}/${entry.name}` : entry.name,
          name: entry.name,
          isLeaf: !entry.isDirectory(),
        }))

      this.cache.set(cacheKey, nodes)
      return nodes
    } catch (err: any) {
      if (err.code === 'ENOENT') {
        return []
      }
      throw err
    }
  }

  async readFile(relativePath: string): Promise<FileContent> {
    const fullPath = this.safePath(relativePath)

    const stat = await fs.stat(fullPath)
    if (stat.isDirectory()) {
      throw new Error('Path is a directory, not a file')
    }

    const raw = await fs.readFile(fullPath, 'utf-8')

    try {
      const { data: frontmatter, content } = matter(raw)
      return {
        path: relativePath,
        frontmatter,
        content,
        raw,
      }
    } catch {
      // If gray-matter fails, return raw content
      return {
        path: relativePath,
        frontmatter: {},
        content: raw,
        raw,
      }
    }
  }

  async writeFile(relativePath: string, content: string): Promise<void> {
    const fullPath = this.safePath(relativePath)
    await fs.writeFile(fullPath, content, 'utf-8')

    // Invalidate cache for parent directory
    const parentPath = path.dirname(relativePath)
    this.cache.delete(parentPath || '__root__')
  }

  async fileExists(relativePath: string): Promise<boolean> {
    try {
      const fullPath = this.safePath(relativePath)
      await fs.access(fullPath)
      return true
    } catch {
      return false
    }
  }

  async listAllFiles(basePath: string = ''): Promise<string[]> {
    const files: string[] = []

    const walk = async (dir: string) => {
      const fullPath = this.safePath(dir)
      try {
        const entries = await fs.readdir(fullPath, { withFileTypes: true })

        for (const entry of entries) {
          if (entry.name.startsWith('.')) continue

          const relativePath = dir ? `${dir}/${entry.name}` : entry.name

          if (entry.isDirectory()) {
            await walk(relativePath)
          } else {
            files.push(relativePath)
          }
        }
      } catch (err) {
        // Skip directories we can't read
      }
    }

    await walk(basePath)
    return files
  }
}
