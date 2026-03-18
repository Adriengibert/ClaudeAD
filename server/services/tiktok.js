import axios from 'axios'

const BASE_URL = 'https://open.tiktokapis.com/v2'

export function getAuthUrl() {
  const params = new URLSearchParams({
    client_key: process.env.TIKTOK_CLIENT_KEY,
    scope: 'video.upload',
    response_type: 'code',
    redirect_uri: 'http://localhost:4000/api/auth/tiktok/callback',
    state: 'beatflow',
  })
  return `https://www.tiktok.com/v2/auth/authorize?${params}`
}

export async function exchangeCode(code) {
  const response = await axios.post('https://open.tiktokapis.com/v2/oauth/token/', {
    client_key: process.env.TIKTOK_CLIENT_KEY,
    client_secret: process.env.TIKTOK_CLIENT_SECRET,
    code,
    grant_type: 'authorization_code',
    redirect_uri: 'http://localhost:4000/api/auth/tiktok/callback',
  })
  return response.data
}

export async function uploadVideo({ title, videoPath }) {
  const headers = {
    Authorization: `Bearer ${process.env.TIKTOK_ACCESS_TOKEN}`,
    'Content-Type': 'application/json',
  }

  // Step 1 — init upload
  const init = await axios.post(
    `${BASE_URL}/post/video/init/`,
    {
      post_info: {
        title,
        privacy_level: 'PUBLIC_TO_EVERYONE',
        disable_duet: false,
        disable_comment: false,
        disable_stitch: false,
        video_cover_timestamp_ms: 1000,
      },
      source_info: {
        source: 'FILE_UPLOAD',
        video_size: videoPath.length,
        chunk_size: videoPath.length,
        total_chunk_count: 1,
      },
    },
    { headers }
  )

  const { upload_url, publish_id } = init.data.data

  // Step 2 — upload binary
  await axios.put(upload_url, videoPath, {
    headers: {
      'Content-Type': 'video/mp4',
      'Content-Range': `bytes 0-${videoPath.length - 1}/${videoPath.length}`,
    },
  })

  return { publish_id }
}
