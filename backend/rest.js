import * as store from './store.js'
import { broadcastToTopic } from './stomp.js'

function isValidPoint(p) {
  return p && typeof p.x === 'number' && typeof p.y === 'number'
}

export function registerRoutes(app, { io, wss } = {}) {
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', uptime: process.uptime() })
  })

  app.get('/api/blueprints', (req, res) => {
    const { author } = req.query
    if (!author) return res.status(400).json({ error: 'author query param required' })
    res.json(store.listByAuthor(author))
  })

  app.get('/api/blueprints/:author/:name', (req, res) => {
    const { author, name } = req.params
    const points = store.findById(author, name)
    if (!points) return res.status(404).json({ error: 'Blueprint not found' })
    res.json({ author, name, points, totalPoints: points.length })
  })

  app.post('/api/blueprints', (req, res) => {
    const { author, name, points } = req.body
    if (!author || !name) return res.status(400).json({ error: 'author and name required' })
    if (store.findById(author, name)) return res.status(409).json({ error: 'Blueprint already exists' })
    const pts = points ?? []
    if (pts.some(p => !isValidPoint(p))) return res.status(400).json({ error: 'invalid point format' })
    store.save(author, name, pts)
    res.status(201).json({ author, name, points: pts, totalPoints: pts.length })
  })

  app.put('/api/blueprints/:author/:name', (req, res) => {
    const { author, name } = req.params
    const { points } = req.body
    if (!store.findById(author, name)) return res.status(404).json({ error: 'Blueprint not found' })
    if (points) {
      if (points.some(p => !isValidPoint(p))) return res.status(400).json({ error: 'invalid point format' })
      store.save(author, name, points)
    }
    const updated = store.findById(author, name)
    res.json({ author, name, points: updated, totalPoints: updated.length })
  })

  app.delete('/api/blueprints/:author/:name', (req, res) => {
    const { author, name } = req.params
    if (!store.findById(author, name)) return res.status(404).json({ error: 'Blueprint not found' })
    store.remove(author, name)

    if (io) {
      io.to(`blueprints.${author}.${name}`).emit('blueprint-deleted', { author, name })
    }
    if (wss) {
      broadcastToTopic(wss, `/topic/blueprint-deleted.${author}.${name}`, { author, name })
    }

    res.status(204).send()
  })
}
