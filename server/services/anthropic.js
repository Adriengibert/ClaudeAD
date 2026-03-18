import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function generateBeatMetadata({ title, bpm, key, genre }) {
  const message = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    messages: [
      {
        role: 'user',
        content: `Tu es un expert en marketing musical. Génère des métadonnées optimisées pour ce beat :
Titre: ${title}
BPM: ${bpm}
Tonalité: ${key}
Genre: ${genre || 'Trap'}

Réponds UNIQUEMENT en JSON avec ces champs :
{
  "youtube_title": "...",
  "youtube_description": "...",
  "youtube_tags": ["...", "..."],
  "tiktok_caption": "...",
  "beatstars_tags": ["...", "..."]
}`,
      },
    ],
  })

  const text = message.content[0].text
  const jsonMatch = text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) throw new Error('Claude did not return valid JSON')
  return JSON.parse(jsonMatch[0])
}

export async function* streamBeatAnalysis({ title, bpm, key }) {
  const stream = await client.messages.stream({
    model: 'claude-sonnet-4-6',
    max_tokens: 512,
    messages: [
      {
        role: 'user',
        content: `Analyse ce beat en 3-4 phrases pour un beatmaker : "${title}" (${bpm} BPM, ${key}). Donne des conseils de marketing et de placement.`,
      },
    ],
  })

  for await (const chunk of stream) {
    if (
      chunk.type === 'content_block_delta' &&
      chunk.delta.type === 'text_delta'
    ) {
      yield chunk.delta.text
    }
  }
}
