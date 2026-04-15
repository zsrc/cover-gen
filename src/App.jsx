import { useState } from 'react'
import { extractPlaylistId, fetchPlaylist } from './lib/spotify'
import { analyzePlaylist } from './lib/claude'
import { generateImage } from './lib/falai'
import LandingPage from './components/LandingPage'
import PlaylistPreview from './components/PlaylistPreview'
import MoodCard from './components/MoodCard'
import CoverResult from './components/CoverResult'
import LoadingState from './components/LoadingState'

// ─── State machine states ─────────────────────────────────────────────────────
// idle → loading_playlist → loading_concept → loading_image → result → error

const LOADING_MESSAGES = {
  loading_playlist: { text: 'Fetching your playlist…' },
  loading_concept:  { text: 'Analysing the vibe…' },
  loading_image:    { text: 'Generating your cover…' },
}

export default function App() {
  const [phase, setPhase]           = useState('idle')
  const [playlistData, setPlaylist] = useState(null)   // { name, description, imageUrl, tracks }
  const [conceptData, setConcept]   = useState(null)   // { mood, style, palette, sdPrompt, negativePrompt }
  const [imageUrl, setImageUrl]     = useState(null)   // CDN URL string from fal.ai
  const [error, setError]           = useState(null)

  // ─── Main pipeline ──────────────────────────────────────────────────────────

  async function handleGenerate(rawUrl) {
    setImageUrl(null)
    setConcept(null)
    setPlaylist(null)
    setError(null)

    const playlistId = extractPlaylistId(rawUrl)
    if (!playlistId) {
      setError('That doesn\'t look like a valid Spotify playlist URL.')
      setPhase('error')
      return
    }

    try {
      // 1 ─ Fetch playlist
      setPhase('loading_playlist')
      const playlist = await fetchPlaylist(playlistId)
      setPlaylist(playlist)

      // 2 ─ Analyse with Claude
      setPhase('loading_concept')
      const concept = await analyzePlaylist(playlist.name, playlist.tracks)
      setConcept(concept)

      // 3 ─ Generate image with fal.ai
      setPhase('loading_image')
      const url = await generateImage(concept.sdPrompt, concept.negativePrompt)
      setImageUrl(url)

      setPhase('result')
    } catch (err) {
      setError(err.message ?? 'Something went wrong.')
      setPhase('error')
    }
  }

  function handleReset() {
    setImageUrl(null)
    setConcept(null)
    setPlaylist(null)
    setError(null)
    setPhase('idle')
  }

  // ─── Render ─────────────────────────────────────────────────────────────────

  const loadingMsg = LOADING_MESSAGES[phase]

  // Idle state: full-page landing
  if (phase === 'idle') {
    return <LandingPage onSubmit={handleGenerate} />
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <main className="mx-auto max-w-4xl px-6 py-10">

        {/* ── Loading ──────────────────────────────────────────── */}
        {loadingMsg && (
          <LoadingState
            phase={phase}
            playlistData={playlistData}
          />
        )}

        {/* ── Result ───────────────────────────────────────────── */}
        {phase === 'result' && conceptData && imageUrl && (
          <>
            {playlistData && (
              <PlaylistPreview playlist={playlistData} className="mb-6" />
            )}
            <div className="grid gap-6 md:grid-cols-2">
              <MoodCard concept={conceptData} />
              <CoverResult
                imageUrl={imageUrl}
                playlistName={playlistData?.name}
                concept={conceptData}
                onNewImage={(url) => setImageUrl(url)}
              />
            </div>
            <div className="mt-8 text-center">
              <button
                onClick={handleReset}
                className="rounded-md border border-border px-4 py-2 text-sm text-muted-foreground hover:bg-muted transition-colors"
              >
                Try another playlist
              </button>
            </div>
          </>
        )}

        {/* ── Error ────────────────────────────────────────────── */}
        {phase === 'error' && (
          <div className="mx-auto max-w-md rounded-lg border border-destructive/40 bg-destructive/5 p-6 text-center">
            <p className="mb-4 text-sm text-destructive">{error}</p>
            <button
              onClick={handleReset}
              className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground hover:opacity-90 transition-opacity"
            >
              Try again
            </button>
          </div>
        )}

      </main>
    </div>
  )
}
