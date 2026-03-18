import axios from 'axios'

const BASE_URL = 'https://api.beatstars.com/v1'

function getHeaders() {
  return {
    Authorization: `Bearer ${process.env.BEATSTARS_ACCESS_TOKEN}`,
    'Content-Type': 'application/json',
  }
}

export async function uploadBeat({ title, bpm, key, tags, audioUrl }) {
  const response = await axios.post(
    `${BASE_URL}/beats`,
    {
      title,
      bpm,
      key,
      tags,
      audio_url: audioUrl,
      store_id: process.env.BEATSTARS_STORE_ID,
    },
    { headers: getHeaders() }
  )
  return response.data
}

export async function getStoreBeats() {
  const response = await axios.get(
    `${BASE_URL}/stores/${process.env.BEATSTARS_STORE_ID}/beats`,
    { headers: getHeaders() }
  )
  return response.data
}
