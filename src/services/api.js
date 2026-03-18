const SERVER_URL = 'http://localhost:4000'

export async function generateMetadata({ title, bpm, key, genre }) {
  const res = await fetch(`${SERVER_URL}/api/beats/metadata`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, bpm, key, genre }),
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export function streamBeatAnalysis({ title, bpm, key }, onChunk, onDone, onError) {
  const params = new URLSearchParams({ title, bpm, key })
  const es = new EventSource(`${SERVER_URL}/api/beats/analyze?${params}`)

  es.onmessage = (e) => {
    if (e.data === '[DONE]') {
      es.close()
      onDone?.()
      return
    }
    const parsed = JSON.parse(e.data)
    if (parsed.error) {
      es.close()
      onError?.(parsed.error)
    } else {
      onChunk(parsed.text)
    }
  }

  es.onerror = () => {
    es.close()
    onError?.('Connexion perdue')
  }

  return () => es.close()
}

export async function uploadAndDistribute(formData) {
  const res = await fetch(`${SERVER_URL}/api/beats/upload`, {
    method: 'POST',
    body: formData,
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}
