import { Router } from 'express'
import multer from 'multer'
import { uploadBeat, getStoreBeats } from '../services/beatstars.js'
import { generateBeatMetadata, streamBeatAnalysis } from '../services/anthropic.js'

const router = Router()
const upload = multer({ dest: 'uploads/' })

// GET /api/beats — list beats from BeatStars
router.get('/', async (req, res) => {
  try {
    const beats = await getStoreBeats()
    res.json(beats)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/beats/metadata — generate metadata with Claude AI
router.post('/metadata', async (req, res) => {
  const { title, bpm, key, genre } = req.body
  if (!title || !bpm || !key) {
    return res.status(400).json({ error: 'title, bpm et key sont requis' })
  }
  try {
    const metadata = await generateBeatMetadata({ title, bpm, key, genre })
    res.json(metadata)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/beats/analyze?title=...&bpm=...&key=... — stream AI analysis via SSE
router.get('/analyze', async (req, res) => {
  const { title, bpm, key } = req.query
  if (!title || !bpm || !key) {
    return res.status(400).json({ error: 'title, bpm et key sont requis' })
  }

  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.flushHeaders()

  try {
    for await (const chunk of streamBeatAnalysis({ title, bpm, key })) {
      res.write(`data: ${JSON.stringify({ text: chunk })}\n\n`)
    }
    res.write('data: [DONE]\n\n')
  } catch (err) {
    res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`)
  } finally {
    res.end()
  }
})

// POST /api/beats/upload — upload beat file + distribute
router.post('/upload', upload.single('audio'), async (req, res) => {
  const { title, bpm, key, genre, platforms } = req.body
  const selectedPlatforms = JSON.parse(platforms || '[]')

  if (!req.file) {
    return res.status(400).json({ error: 'Fichier audio requis' })
  }

  const results = {}

  if (selectedPlatforms.includes('BeatStars')) {
    try {
      results.beatstars = await uploadBeat({ title, bpm, key, audioUrl: req.file.path })
    } catch (err) {
      results.beatstars = { error: err.message }
    }
  }

  res.json({ success: true, results })
})

export default router
