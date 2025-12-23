import { Router } from 'express'
import { FileService } from '../services/fileService.js'

const router = Router()
const fileService = new FileService()

// Get directory tree (lazy loading)
router.get('/tree', async (req, res) => {
  try {
    const path = (req.query.path as string) || ''
    const entries = await fileService.listDirectory(path)
    res.json({ entries })
  } catch (err: any) {
    console.error('Error listing directory:', err)
    res.status(500).json({ error: err.message })
  }
})

// Get file content
router.get('/file', async (req, res) => {
  try {
    const path = req.query.path as string
    if (!path) {
      return res.status(400).json({ error: 'Path required' })
    }
    const file = await fileService.readFile(path)
    res.json(file)
  } catch (err: any) {
    console.error('Error reading file:', err)
    res.status(500).json({ error: err.message })
  }
})

// Save file content
router.put('/file', async (req, res) => {
  try {
    const path = req.query.path as string
    if (!path) {
      return res.status(400).json({ error: 'Path required' })
    }
    const { content } = req.body
    await fileService.writeFile(path, content)
    res.json({ success: true })
  } catch (err: any) {
    console.error('Error writing file:', err)
    res.status(500).json({ error: err.message })
  }
})

// List all files (for search)
router.get('/files', async (_req, res) => {
  try {
    const files = await fileService.listAllFiles()
    res.json({ files })
  } catch (err: any) {
    console.error('Error listing files:', err)
    res.status(500).json({ error: err.message })
  }
})

export { router as fileRoutes }
