import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { fal } from '@fal-ai/client'

const app  = express()
const PORT = process.env.PORT ?? 3001

app.use(cors({ origin: 'http://localhost:5173' }))
app.use(express.json())

// ─── Spotify OAuth ────────────────────────────────────────────────────────────

const { SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET } = process.env

let spotifyToken       = null
let spotifyTokenExpiry = 0

async function getSpotifyToken() {
  if (spotifyToken && Date.now() < spotifyTokenExpiry) return spotifyToken

  const res = await fetch('https://accounts.spotify.com/api/token', {
    method:  'POST',
    headers: {
      'Content-Type':  'application/x-www-form-urlencoded',
      'Authorization': 'Basic ' + Buffer.from(`${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`).toString('base64'),
    },
    body: 'grant_type=client_credentials',
  })

  if (!res.ok) throw new Error(`Spotify token error (${res.status})`)
  const data         = await res.json()
  spotifyToken       = data.access_token
  spotifyTokenExpiry = Date.now() + (data.expires_in - 60) * 1000
  return spotifyToken
}

app.get('/playlist', async (req, res) => {
  const { id } = req.query
  if (!id) return res.status(400).json({ error: 'Missing playlist id' })

  if (!/^[A-Za-z0-9]{22}$/.test(id)) {
    return res.status(400).json({ error: 'Invalid playlist ID format.' })
  }

  try {
    const token    = await getSpotifyToken()
    const fields   = 'name,description,images,tracks.items(track(name,artists(name),album(name)))'
    const response = await fetch(
      `https://api.spotify.com/v1/playlists/${id}?fields=${encodeURIComponent(fields)}`,
      { headers: { Authorization: `Bearer ${token}` } }
    )

    if (response.status === 404) {
      return res.status(404).json({ error: 'Playlist not found. Check the URL and make sure it is public.' })
    }
    if (!response.ok) {
      const body = await response.text()
      return res.status(502).json({ error: `Spotify API error (${response.status}): ${body}` })
    }

    const data   = await response.json()
    const tracks = (data.tracks?.items ?? [])
      .filter((item) => item?.track)
      .slice(0, 20)
      .map((item) => ({
        name:    item.track.name,
        artists: item.track.artists.map((a) => a.name),
        album:   item.track.album?.name ?? null,
      }))

    res.json({
      name:        data.name,
      description: data.description ?? '',
      imageUrl:    data.images?.[0]?.url ?? null,
      tracks,
    })
  } catch (err) {
    console.error('[/playlist]', err.message)
    res.status(500).json({ error: err.message })
  }
})

// ─── fal.ai image generation ──────────────────────────────────────────────────
//
// Model options (swap FAL_MODEL to change):
//   'fal-ai/flux/schnell'  — fastest, ~1-3s, $0.003/MP  ← default
//   'fal-ai/flux-2/flash'  — sub-second, slightly higher quality
//   'fal-ai/flux/dev'      — ~5s, best quality, $0.025/MP

const FAL_MODEL = 'fal-ai/flux/schnell'

fal.config({ credentials: process.env.FAL_KEY })

app.post('/generate-image', async (req, res) => {
  const { prompt, negativePrompt } = req.body
  if (!prompt) return res.status(400).json({ error: 'Missing prompt' })

  try {
    const result = await fal.subscribe(FAL_MODEL, {
      input: {
        prompt,
        negative_prompt:       negativePrompt ?? '',
        image_size:            'square_hd',
        num_inference_steps:   4,
        guidance_scale:        3.5,
        num_images:            1,
        output_format:         'jpeg',
        enable_safety_checker: true,
      },
    })

    const imageUrl = result.data?.images?.[0]?.url ?? result.images?.[0]?.url
    if (!imageUrl) throw new Error('No image returned from fal.ai')

    res.json({ imageUrl })
  } catch (err) {
    console.error('[/generate-image]', err.message)
    res.status(500).json({ error: err.message })
  }
})

// ─── Start ────────────────────────────────────────────────────────────────────
// In local dev: start the HTTP server.
// In Vercel serverless: export the app and let Vercel call it as a handler.

if (!process.env.VERCEL) {
  app.listen(PORT, () => console.log(`Proxy server running on http://localhost:${PORT}`))
}

export default app
