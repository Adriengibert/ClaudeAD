import { Router } from 'express'
import { getAuthUrl as ytAuthUrl, exchangeCode as ytExchangeCode } from '../services/youtube.js'
import { getAuthUrl as ttAuthUrl, exchangeCode as ttExchangeCode } from '../services/tiktok.js'

const router = Router()

// YouTube OAuth
router.get('/youtube', (req, res) => {
  res.redirect(ytAuthUrl())
})

router.get('/youtube/callback', async (req, res) => {
  const { code } = req.query
  const tokens = await ytExchangeCode(code)
  console.log('YouTube refresh_token:', tokens.refresh_token)
  res.json({ message: 'Autorisé ! Copiez le refresh_token affiché dans la console.', tokens })
})

// TikTok OAuth
router.get('/tiktok', (req, res) => {
  res.redirect(ttAuthUrl())
})

router.get('/tiktok/callback', async (req, res) => {
  const { code } = req.query
  const data = await ttExchangeCode(code)
  console.log('TikTok tokens:', data)
  res.json({ message: 'TikTok autorisé !', data })
})

export default router
