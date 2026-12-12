import 'dotenv/config'
import express from 'express'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { DESTINATIONS } from './data/destinations.js'
import { createPlan } from './engine/plan.js'
import { bookTrip } from './engine/book.js'
import { reroutePlan } from './engine/reroute.js'
import { enrichWithGemini } from './engine/ai.js'
import { ApiError } from './engine/parse.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const app = express()
const port = Number(process.env.PORT) || 8787

app.use(express.json({ limit: '1mb' }))

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    ai: process.env.GEMINI_API_KEY ? 'gemini-enabled' : 'offline',
    destinations: DESTINATIONS.map((d) => ({ id: d.id, name: d.name, state: d.state })),
  })
})

app.post('/api/plan', async (req, res, next) => {
  try {
    const plan = createPlan(req.body?.prompt)
    if (process.env.GEMINI_API_KEY) {
      const ai = await enrichWithGemini(plan)
      if (ai) plan.ai = ai
    }
    res.json({ plan })
  } catch (error) {
    next(error)
  }
})

app.post('/api/reroute', (req, res, next) => {
  try {
    const { plan, mode } = req.body || {}
    if (!plan) throw new ApiError(400, 'Send the current plan to re-route it.')
    res.json({ plan: reroutePlan(plan, mode) })
  } catch (error) {
    next(error)
  }
})

app.post('/api/book', (req, res, next) => {
  try {
    const { plan, selection } = req.body || {}
    if (!plan) throw new ApiError(400, 'Send a plan before booking.')
    res.json({ booking: bookTrip(plan, selection || {}) })
  } catch (error) {
    next(error)
  }
})

// Production: serve the built React app from the same server.
const dist = path.join(root, 'dist')
if (fs.existsSync(dist)) {
  app.use(express.static(dist))
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) return next()
    res.sendFile(path.join(dist, 'index.html'))
  })
}

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error)
  const status = error instanceof ApiError ? error.status : 500
  if (status >= 500) console.error(error)
  res.status(status).json({ error: error.message || 'Something went wrong.' })
})

// Local dev stays on 127.0.0.1. Hosts that set PORT need all interfaces.
const host = process.env.HOST || (process.env.PORT ? '0.0.0.0' : '127.0.0.1')

app.listen(port, host, () => {
  console.log(`\n  Wanderly API on http://${host}:${port}`)
  console.log(`  AI: ${process.env.GEMINI_API_KEY ? 'Gemini enabled' : 'offline mock data (no key set)'}\n`)
})
