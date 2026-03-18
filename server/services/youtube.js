import axios from 'axios'
import { google } from 'googleapis'

function getOAuth2Client() {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    'http://localhost:4000/api/auth/youtube/callback'
  )
  oauth2Client.setCredentials({
    refresh_token: process.env.YOUTUBE_REFRESH_TOKEN,
  })
  return oauth2Client
}

export function getAuthUrl() {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    'http://localhost:4000/api/auth/youtube/callback'
  )
  return oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: ['https://www.googleapis.com/auth/youtube.upload'],
  })
}

export async function exchangeCode(code) {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    'http://localhost:4000/api/auth/youtube/callback'
  )
  const { tokens } = await oauth2Client.getToken(code)
  return tokens
}

export async function uploadVideo({ title, description, tags, videoPath }) {
  const auth = getOAuth2Client()
  const youtube = google.youtube({ version: 'v3', auth })

  const response = await youtube.videos.insert({
    part: ['snippet', 'status'],
    requestBody: {
      snippet: {
        title,
        description,
        tags,
        categoryId: '10',
        channelId: process.env.YOUTUBE_CHANNEL_ID,
      },
      status: { privacyStatus: 'public' },
    },
    media: {
      body: videoPath,
    },
  })

  return response.data
}
