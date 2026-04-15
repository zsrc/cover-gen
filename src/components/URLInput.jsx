import { useState } from 'react'
import { extractPlaylistId } from '@/lib/spotify'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export default function URLInput({ onSubmit }) {
  const [url, setUrl]     = useState('')
  const [error, setError] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    const id = extractPlaylistId(url.trim())
    if (!id) {
      setError('Please paste a valid Spotify playlist link or URI.')
      return
    }
    setError('')
    onSubmit(url.trim())
  }

  function handleChange(e) {
    setUrl(e.target.value)
    if (error) setError('')
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
      {/* Hero text */}
      <div className="mb-10 text-center">
        <h2 className="text-4xl font-bold tracking-tight mb-3">
          Turn your playlist into art
        </h2>
        <p className="text-muted-foreground text-base max-w-sm">
          Paste a Spotify playlist link and we'll generate a unique cover using AI.
        </p>
      </div>

      {/* Card */}
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-lg flex flex-col gap-4"
      >
        <Input
          type="text"
          value={url}
          onChange={handleChange}
          placeholder="Paste a Spotify playlist link…"
          aria-label="Spotify playlist URL"
          className="bg-background text-foreground placeholder:text-muted-foreground h-11 text-sm"
          autoFocus
        />

        {error && (
          <p className="text-xs text-destructive -mt-2">{error}</p>
        )}

        <Button
          type="submit"
          disabled={!url.trim()}
          className="h-11 font-semibold text-sm text-black hover:opacity-90 transition-opacity"
          style={{ backgroundColor: '#1DB954' }}
        >
          Generate Cover
        </Button>
      </form>

      <p className="mt-5 text-xs text-muted-foreground">
        Works with any public Spotify playlist
      </p>
    </div>
  )
}
