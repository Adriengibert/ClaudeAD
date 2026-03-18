import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import authRouter from './routes/auth.js'
import beatsRouter from './routes/beats.js'

const app = express()
const PORT = process.env.PORT || 4000

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }))
app.use(express.json())

app.get('/health', (req, res) => res.json({ status: 'ok', app: 'BeatFlow' }))

app.use('/api/auth', authRouter)
app.use('/api/beats', beatsRouter)

app.listen(PORT, () => {
  console.log(`BeatFlow server running on http://localhost:${PORT}`)
})
