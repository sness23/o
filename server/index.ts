import express from 'express'
import cors from 'cors'
import { fileRoutes } from './routes/files.js'
import { graphRoutes } from './routes/graph.js'

const app = express()
const PORT = 9400

app.use(cors())
app.use(express.json())

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok' })
})

// Mount routes
app.use('/api', fileRoutes)
app.use('/api', graphRoutes)

app.listen(PORT, () => {
  console.log(`API server running at http://localhost:${PORT}`)
})
