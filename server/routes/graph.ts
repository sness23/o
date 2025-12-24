import { Router } from 'express'
import { LinkService } from '../services/linkService.js'

const router = Router()
const linkService = new LinkService()

// Get graph data for a file
router.get('/graph', async (req, res) => {
  try {
    const path = req.query.path as string
    const depth = parseInt(req.query.depth as string) || 3

    if (!path) {
      return res.status(400).json({ error: 'Path required' })
    }

    const graph = await linkService.getGraph(path, depth)
    res.json(graph)
  } catch (err: any) {
    console.error('Error getting graph:', err)
    res.status(500).json({ error: err.message })
  }
})

// Get graph data for a directory (all .md files linked)
router.get('/graph/directory', async (req, res) => {
  try {
    const path = req.query.path as string

    if (!path) {
      return res.status(400).json({ error: 'Path required' })
    }

    const graph = await linkService.getDirectoryGraph(path)
    res.json(graph)
  } catch (err: any) {
    console.error('Error getting directory graph:', err)
    res.status(500).json({ error: err.message })
  }
})

// Get links from a file
router.get('/links', async (req, res) => {
  try {
    const path = req.query.path as string
    if (!path) {
      return res.status(400).json({ error: 'Path required' })
    }
    const links = await linkService.getLinks(path)
    res.json(links)
  } catch (err: any) {
    console.error('Error getting links:', err)
    res.status(500).json({ error: err.message })
  }
})

export { router as graphRoutes }
